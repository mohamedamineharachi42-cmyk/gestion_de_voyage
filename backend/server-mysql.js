const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

// Clé Stripe en dur pour éviter l'erreur
const stripe = require('stripe')('sk_test_51TFC5SJyDKYJDOShlngnQDGM5081lDf6ZTd6poMvwscqrLuT9ogMym1BbcCcJM0nLpXNmtGxB7zy3SkiV7rifpoN00WnjiUgd1');

const app = express();
app.use(cors());
app.use(express.json());

// Configuration MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'transport_srt',
    port: 3306
});

// Connecter à MySQL
db.connect((err) => {
    if (err) {
        console.error('❌ Erreur MySQL:', err.message);
        return;
    }
    console.log('✅ Connecté à MySQL');
    console.log('📊 Base de données: transport_srt');
});

console.log('🔑 Stripe chargé avec succès');

// ============ ROUTES ============

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', database: 'MySQL', message: 'Serveur fonctionnel' });
});

// Récupérer tous les voyages
app.get('/api/voyages', (req, res) => {
    const { depart, arrivee, date } = req.query;
    
    let query = `SELECT * FROM voyages WHERE 1=1`;
    const params = [];
    
    if (depart) {
        query += ` AND ville_depart = ?`;
        params.push(depart);
    }
    if (arrivee) {
        query += ` AND ville_arrivee = ?`;
        params.push(arrivee);
    }
    if (date) {
        query += ` AND date_voyage = ?`;
        params.push(date);
    }
    
    query += ` ORDER BY date_voyage, heure_depart`;
    
    db.query(query, params, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
        }
        
        const voyages = results.map(v => ({
            ...v,
            places_reservees: v.places_reservees ? JSON.parse(v.places_reservees) : []
        }));
        
        res.json(voyages);
    });
});

// Prochains voyages
app.get('/api/voyages/prochains', (req, res) => {
    db.query(`SELECT * FROM voyages WHERE date_voyage >= CURDATE() ORDER BY date_voyage LIMIT 10`, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ========== CRUD VOYAGES (Admin) ==========

// Ajouter un voyage (POST)
app.post('/api/admin/voyages', (req, res) => {
    const { ville_depart, ville_arrivee, date_voyage, heure_depart, heure_arrivee, chauffeur_nom, bus_immat, prix, capacite } = req.body;
    
    // Validation des champs obligatoires
    if (!ville_depart || !ville_arrivee || !date_voyage || !heure_depart || !prix || !capacite) {
        return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis' });
    }
    
    const query = `
        INSERT INTO voyages (ville_depart, ville_arrivee, date_voyage, heure_depart, heure_arrivee, chauffeur_nom, bus_immat, prix, capacite, places_reservees) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    db.query(query, [ville_depart, ville_arrivee, date_voyage, heure_depart, heure_arrivee, chauffeur_nom || '', bus_immat || '', prix, capacite, '[]'], (err, result) => {
        if (err) {
            console.error('Erreur ajout voyage:', err);
            return res.status(500).json({ error: err.message });
        }
        res.json({ 
            success: true, 
            message: 'Voyage ajouté avec succès',
            id: result.insertId 
        });
    });
});

// Modifier un voyage (PUT)
app.put('/api/admin/voyages/:id', (req, res) => {
    const { id } = req.params;
    const { ville_depart, ville_arrivee, date_voyage, heure_depart, heure_arrivee, chauffeur_nom, bus_immat, prix, capacite, statut } = req.body;
    
    const query = `
        UPDATE voyages 
        SET ville_depart = ?, 
            ville_arrivee = ?, 
            date_voyage = ?, 
            heure_depart = ?, 
            heure_arrivee = ?, 
            chauffeur_nom = ?, 
            bus_immat = ?, 
            prix = ?, 
            capacite = ?,
            statut = ?
        WHERE id = ?
    `;
    
    db.query(query, [ville_depart, ville_arrivee, date_voyage, heure_depart, heure_arrivee, chauffeur_nom, bus_immat, prix, capacite, statut || 'programme', id], (err, result) => {
        if (err) {
            console.error('Erreur modification voyage:', err);
            return res.status(500).json({ error: err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Voyage non trouvé' });
        }
        res.json({ 
            success: true, 
            message: 'Voyage modifié avec succès' 
        });
    });
});

// Supprimer un voyage (DELETE)
app.delete('/api/admin/voyages/:id', (req, res) => {
    const { id } = req.params;
    
    // Vérifier si le voyage existe
    db.query('SELECT id FROM voyages WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.error('Erreur vérification voyage:', err);
            return res.status(500).json({ error: err.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Voyage non trouvé' });
        }
        
        // Supprimer le voyage
        db.query('DELETE FROM voyages WHERE id = ?', [id], (err, result) => {
            if (err) {
                console.error('Erreur suppression voyage:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ 
                success: true, 
                message: 'Voyage supprimé avec succès' 
            });
        });
    });
});

// Récupérer un voyage spécifique (GET by ID)
app.get('/api/admin/voyages/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT * FROM voyages WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.error('Erreur récupération voyage:', err);
            return res.status(500).json({ error: err.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Voyage non trouvé' });
        }
        res.json(results[0]);
    });
});

// Récupérer tous les chauffeurs
app.get('/api/chauffeurs', (req, res) => {
    db.query('SELECT * FROM chauffeurs', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Récupérer tous les bus
app.get('/api/bus', (req, res) => {
    db.query('SELECT * FROM bus', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Créer une réservation
app.post('/api/reservations', (req, res) => {
    const { voyage_id, nom, cin, telephone, email, places, mode_paiement, total } = req.body;
    
    const numeroTicket = 'TKT-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
    const dateReservation = new Date();
    
    const query = `INSERT INTO reservations (numero_ticket, voyage_id, nom_passager, cin_passager, telephone, email, places, total, mode_paiement, date_reservation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(query, [numeroTicket, voyage_id, nom, cin, telephone, email || '', JSON.stringify(places), total, mode_paiement, dateReservation], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
        }
        
        // Mettre à jour les places réservées dans le voyage
        db.query(`SELECT places_reservees FROM voyages WHERE id = ?`, [voyage_id], (err, row) => {
            let reserved = [];
            if (row && row.length > 0 && row[0].places_reservees) {
                reserved = JSON.parse(row[0].places_reservees);
            }
            const newReserved = [...new Set([...reserved, ...places])];
            
            db.query(`UPDATE voyages SET places_reservees = ? WHERE id = ?`, [JSON.stringify(newReserved), voyage_id]);
        });
        
        res.json({
            success: true,
            message: 'Réservation confirmée',
            numero_ticket: numeroTicket,
            places: places
        });
    });
});

// ============ ADMIN ROUTES ============

// Login admin
app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body;
    if (email === 'admin@srt-tozeur.tn' && password === 'admin123') {
        res.json({ success: true, token: 'demo-token-' + Date.now() });
    } else {
        res.status(401).json({ error: 'Identifiants incorrects' });
    }
});

// Toutes les réservations (admin)
app.get('/api/admin/reservations', (req, res) => {
    db.query('SELECT * FROM reservations ORDER BY date_reservation DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ========== ROUTES STRIPE (PAIEMENT) ==========

// Créer une session de paiement
app.post('/api/create-payment', async (req, res) => {
    const { amount, voyage_id, places, nom, prenom, email, telephone, date_voyage, heure_depart, ville_depart, ville_arrivee } = req.body;
    
    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'eur',
                    product_data: {
                        name: `SRT Tozeur - ${ville_depart} → ${ville_arrivee}`,
                        description: `Date: ${date_voyage} à ${heure_depart} | Places: ${places.join(', ')}`,
                        images: ['https://upload.wikimedia.org/wikipedia/commons/c/ce/Flag_of_Tunisia.svg'],
                    },
                    unit_amount: Math.round(amount * 100),
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `http://localhost:3000/success.html?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `http://localhost:3000/cancel.html`,
            customer_email: email,
            metadata: {
                voyage_id: voyage_id.toString(),
                places: JSON.stringify(places),
                nom: nom,
                prenom: prenom || '',
                telephone: telephone,
                date_voyage: date_voyage,
                heure_depart: heure_depart,
                ville_depart: ville_depart,
                ville_arrivee: ville_arrivee
            }
        });
        
        res.json({ url: session.url });
    } catch (error) {
        console.error('Erreur Stripe:', error);
        res.status(500).json({ error: error.message });
    }
});

// Webhook Stripe (pour confirmer le paiement)
app.post('/api/stripe-webhook', express.raw({type: 'application/json'}), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;
    
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const { voyage_id, places, nom, prenom, telephone, date_voyage, heure_depart, ville_depart, ville_arrivee } = session.metadata;
        
        const numeroTicket = 'TKT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
        const total = session.amount_total / 100;
        
        db.query(
            `INSERT INTO reservations (numero_ticket, voyage_id, nom_passager, prenom_passager, cin_passager, telephone, email, places, total, mode_paiement, date_reservation, statut) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [numeroTicket, voyage_id, nom, prenom, 'PAIEMENT_EN_LIGNE', telephone, session.customer_email, JSON.stringify(JSON.parse(places)), total, 'carte_en_ligne', new Date(), 'confirmé'],
            (err) => {
                if (err) {
                    console.error('Erreur sauvegarde:', err);
                } else {
                    console.log(`✅ Réservation ${numeroTicket} enregistrée`);
                }
            }
        );
        
        db.query(`SELECT places_reservees FROM voyages WHERE id = ?`, [voyage_id], (err, rows) => {
            if (!err && rows.length > 0) {
                let reserved = [];
                if (rows[0].places_reservees) {
                    try {
                        reserved = JSON.parse(rows[0].places_reservees);
                    } catch(e) {}
                }
                const newPlaces = JSON.parse(places);
                const newReserved = [...new Set([...reserved, ...newPlaces])];
                db.query(`UPDATE voyages SET places_reservees = ? WHERE id = ?`, [JSON.stringify(newReserved), voyage_id]);
            }
        });
    }
    
    res.json({received: true});
});

// ============ DÉMARRAGE ============
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Serveur MySQL démarré sur http://localhost:${PORT}`);
    console.log(`📦 Base de données: MySQL (transport_srt)`);
    console.log(`\n📋 Routes disponibles:`);
    console.log(`   GET  http://localhost:${PORT}/api/health`);
    console.log(`   GET  http://localhost:${PORT}/api/voyages`);
    console.log(`   GET  http://localhost:${PORT}/api/chauffeurs`);
    console.log(`   GET  http://localhost:${PORT}/api/bus`);
    console.log(`   POST http://localhost:${PORT}/api/reservations`);
    console.log(`   POST http://localhost:${PORT}/api/admin/login`);
    console.log(`   POST http://localhost:${PORT}/api/admin/voyages`);
    console.log(`   PUT  http://localhost:${PORT}/api/admin/voyages/:id`);
    console.log(`   DELETE http://localhost:${PORT}/api/admin/voyages/:id`);
    console.log(`\n🧪 Test: http://localhost:${PORT}/api/health\n`);
});