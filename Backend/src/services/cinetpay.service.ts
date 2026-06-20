import axios from 'axios';
import { config } from '../config/app.config';

// ─── Service CinetPay ─────────────────────────────────────────────────────────
export class CinetPayService {
    private apiKey: string;
    private siteId: string;
    private baseUrl: string;

    constructor() {
        this.apiKey  = config.cinetpay.apiKey;
        this.siteId  = config.cinetpay.siteId;
        this.baseUrl = config.cinetpay.apiUrl;
    }

    // Initialise un paiement CinetPay — retourne le token + l'URL de paiement
    async initializePayment(params: {
        transactionId: string;
        amount: number;
        currency?: string;
        description: string;
        customerName: string;
        customerSurname: string;
        customerEmail: string;
        customerPhone?: string;
    }) {
        const payload = {
            apikey:                 this.apiKey,
            site_id:                this.siteId,
            transaction_id:         params.transactionId,
            amount:                 params.amount,
            currency:               params.currency || 'XOF',
            alternative_currency:   '',
            description:            params.description,
            customer_id:            params.transactionId,
            customer_name:          params.customerName,
            customer_surname:       params.customerSurname,
            customer_email:         params.customerEmail,
            customer_phone_number:  params.customerPhone || '',
            customer_address:       '',
            customer_city:          '',
            customer_country:       'CI',
            customer_state:         'CI',
            customer_zip_code:      '00225',
            notify_url:             `${config.apiUrl}/api/payments/webhook`,
            return_url:             `${config.frontendUrl}/payment/success?txn=${params.transactionId}`,
            channels:               'ALL',
            metadata:               params.transactionId,
            lang:                   'fr'
        };

        const { data } = await axios.post(`${this.baseUrl}/payment`, payload, {
            headers: { 'Content-Type': 'application/json' }
        });
        return data;
    }

    // Vérifie le statut d'un paiement auprès de CinetPay
    async checkPayment(transactionId: string) {
        const payload = {
            apikey:         this.apiKey,
            site_id:        this.siteId,
            transaction_id: transactionId
        };
        const { data } = await axios.post(`${this.baseUrl}/payment/check`, payload, {
            headers: { 'Content-Type': 'application/json' }
        });
        return data;
    }

    // Vire de l'argent vers un compte Mobile Money (API Transfer CinetPay)
    async transferMoney(params: {
        phone: string;
        amount: number;
        clientTransactionId: string;
        prefix?: string;
        notifyUrl?: string;
    }) {
        if (!this.apiKey) {
            console.log(`[CinetPay Transfer simulé] ${params.amount} XOF → ${params.phone} (txn: ${params.clientTransactionId})`);
            return { code: '0', message: 'Simulation' };
        }

        const payload = {
            apikey:  this.apiKey,
            site_id: this.siteId,
            lang:    'fr',
            data: [{
                prefix:               params.prefix || '225',
                phone:                params.phone,
                amount:               params.amount,
                notify_url:           params.notifyUrl || '',
                client_transaction_id: params.clientTransactionId
            }]
        };

        const { data } = await axios.post(
            'https://client.cinetpay.com/v1/transfer/money/send/contact',
            payload,
            { headers: { 'Content-Type': 'application/json' } }
        );
        return data;
    }
}
