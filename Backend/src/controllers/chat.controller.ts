import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Conversation } from '../models/conversation.model';
import { Message } from '../models/message.model';
import { User } from '../models/user.model';

export class ChatController {

    // POST /api/chat/conversations — crée ou retourne la conversation client↔prestataire
    getOrCreateConversation = async (req: Request, res: Response) => {
        try {
            const clientId   = (req as any).user.id;
            const { providerId } = req.body;
            if (!providerId) return res.status(400).json({ message: 'providerId requis' });

            const [conv] = await Conversation.findOrCreate({
                where: { clientId, providerId },
                defaults: { clientId, providerId, lastMessageAt: null } as any,
            });
            res.json(conv);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // GET /api/chat/conversations — liste les conversations de l'utilisateur connecté
    getConversations = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const convs = await Conversation.findAll({
                where: {
                    [Op.or]: [{ clientId: userId }, { providerId: userId }],
                },
                order: [['dernier_message_le', 'DESC NULLS LAST']],
            });

            // Enrichit avec la dernière info utilisateur et le dernier message
            const result = await Promise.all(convs.map(async (c) => {
                const otherId = c.clientId === userId ? c.providerId : c.clientId;
                const other = await User.findByPk(otherId, { attributes: ['id', 'firstName', 'lastName'] });
                const lastMsg = await Message.findOne({
                    where: { conversationId: c.id },
                    order: [['cree_le', 'DESC']],
                });
                const unread = await Message.count({
                    where: { conversationId: c.id, senderId: { [Op.ne]: userId }, isRead: false },
                });
                return { ...c.toJSON(), other, lastMessage: lastMsg, unread };
            }));

            res.json(result);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // POST /api/chat/conversations/:id/messages — fallback REST (si socket indisponible)
    sendMessage = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const id = req.params.id as string;
            const { content } = req.body;
            if (!content?.trim()) return res.status(400).json({ message: 'Contenu vide' });

            const conv = await Conversation.findByPk(id);
            if (!conv || (conv.clientId !== userId && conv.providerId !== userId))
                return res.status(403).json({ message: 'Accès refusé' });

            const message = await Message.create({
                conversationId: id,
                senderId: userId,
                content: content.trim(),
                isRead: false,
            } as any);

            conv.lastMessageAt = new Date();
            await conv.save();

            res.status(201).json(message);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // GET /api/chat/conversations/:id/messages — messages paginés + marque comme lus
    getMessages = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const id = req.params.id as string;
            const page   = parseInt(req.query.page as string) || 1;
            const limit  = 50;

            const conv = await Conversation.findByPk(id);
            if (!conv || (conv.clientId !== userId && conv.providerId !== userId))
                return res.status(403).json({ message: 'Accès refusé' });

            const messages = await Message.findAll({
                where: { conversationId: id },
                order: [['cree_le', 'ASC']],
                limit,
                offset: (page - 1) * limit,
            });

            // Marque les messages de l'autre côté comme lus
            await Message.update(
                { isRead: true },
                { where: { conversationId: id, senderId: { [Op.ne]: userId }, isRead: false } }
            );

            res.json(messages);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };
}
