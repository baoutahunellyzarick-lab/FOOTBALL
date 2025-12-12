README - CALOUCHA Backend

Installation rapide:
1. Installer Node.js (>=16)
2. git clone <repo>
3. npm install
4. Copier .env.example -> .env et renseigner MONGODB_URI et ADMIN_API_KEY
5. npm run dev

Endpoints exposés:
GET  /api/dailypicks?coupon_type=SAFE|JACKPOT
POST /api/admin/add-prediction  (HEADER x-api-key: <ADMIN_API_KEY>)
POST /api/admin/update-result   (HEADER x-api-key: <ADMIN_API_KEY>)

Notes techniques:
- DB: MongoDB (CalouchaDB)
- Collection: matchpredictions
- update_match_results applique une logique basique pour détecter si le pari est gagnant.
- Améliorations possibles: ajouter un champ `bet_option_type` (enum) pour un calcul plus rigoureux, supporter handicaps asiatiques, cotes multiples, etc.