# Fiverr Backend API - Exemples de requêtes

## Users

### Créer un utilisateur
```bash
curl -X POST http://localhost:5000/api/users \
-H "Content-Type: application/json" \
-d '{"username": "seller1", "email": "seller1@example.com", "password": "password123", "isSeller": true}'
```

### Récupérer tous les utilisateurs
```bash
curl -X GET http://localhost:5000/api/users
```

## Gigs

### Créer un Gig (nécessite un userId d'un vendeur)
```bash
curl -X POST http://localhost:5000/api/gigs \
-H "Content-Type: application/json" \
-d '{"title": "Développement Web React", "description": "Je vais créer votre site web pro", "price": 150.00, "userId": 1}'
```

### Récupérer tous les Gigs
```bash
curl -X GET http://localhost:5000/api/gigs
```

## Orders

### Créer une commande
```bash
curl -X POST http://localhost:5000/api/orders \
-H "Content-Type: application/json" \
-d '{"gigId": 1, "buyerId": 2}'
```

### Marquer une commande comme terminée
```bash
curl -X PUT http://localhost:5000/api/orders/1/complete
```
