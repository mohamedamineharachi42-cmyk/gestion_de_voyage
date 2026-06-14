const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();

app.use(cors());
app.use(express.json());

// Base de données SQLite (nouvelle)
const db = new sqlite3.Database('./transport.db');

// Créer les tables
db.serialize(() => {
    // Supprimer les anciennes tables si elles existent
    db.run(`DROP TABLE IF EXISTS voyages`);
    db.run(`DROP TABLE IF EXISTS reservations`);
    
    // Créer la table voyages
    db.run(`CREATE TABLE voyages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ville_depart TEXT NOT NULL,
        ville_arrivee TEXT NOT NULL,
        date_voyage TEXT NOT NULL,
        heure_depart TEXT NOT NULL,
        heure_arrivee TEXT NOT NULL,
        chauffeur_nom TEXT NOT NULL,
        bus_immat TEXT NOT NULL,
        prix REAL NOT NULL,
        capacite INTEGER NOT NULL,
        places_reservees TEXT DEFAULT '[]'
    )`);
    
    // Créer la table reservations
    db.run(`CREATE TABLE reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        numero_ticket TEXT UNIQUE NOT NULL,
        voyage_id INTEGER NOT NULL,
        nom_passager TEXT NOT NULL,
        cin_passager TEXT NOT NULL,
        telephone TEXT NOT NULL,
        email TEXT,
        places TEXT NOT NULL,
        total REAL NOT NULL,
        mode_paiement TEXT NOT NULL,
        date_reservation TEXT NOT NULL
    )`);
    
    // Insérer les voyages
    const insertStmt = db.prepare(`INSERT INTO voyages (ville_depart, ville_arrivee, date_voyage, heure_depart, heure_arrivee, chauffeur_nom, bus_immat, prix, capacite, places_reservees) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    
    const voyages = [
        ['Tozeur', 'Tunis', '2026-06-15', '07:00', '13:00', 'Ali Ben Salem', 'BUS-001', 35, 50, '[]'],
        ['Tozeur', 'Tunis', '2026-06-15', '14:00', '20:00', 'Mohamed Gharbi', 'BUS-002', 35, 50, '[5,12,23]'],
        ['Tozeur', 'Sfax', '2026-06-16', '08:00', '11:30', 'Kamel Jendoubi', 'BUS-003', 22, 45, '[]'],
        ['Tozeur', 'Sousse', '2026-06-16', '09:00', '13:00', 'Nabil Trabelsi', 'BUS-001', 25, 50, '[3,7,11]'],
        ['Tunis', 'Tozeur', '2026-06-17', '07:00', '13:00', 'Ali Ben Salem', 'BUS-002', 35, 50, '[]'],
        ['Sfax', 'Tozeur', '2026-06-17', '10:00', '13:30', 'Mohamed Gharbi', 'BUS-003', 22, 45, '[]'],
        ['Tozeur', 'Tunis', '2026-06-18', '07:00', '13:00', 'Kamel Jendoubi', 'BUS-001', 35, 50, '[]'],
        ['Tozeur', 'Tunis', '2026-06-18', '15:00', '21:00', 'Nabil Trabelsi', 'BUS-002', 35, 50, '[8,15,42]'],
        ['Tozeur', 'Tunis', '2026-06-20', '08:00', '14:00', 'Ali Ben Salem', 'BUS-001', 35, 50, '[]'],
        ['Tozeur', 'Tunis', '2026-06-20', '16:00', '22:00', 'Mohamed Gharbi', 'BUS-002', 35, 50, '[]'],
        ['Tozeur', 'Sfax', '2026-06-21', '09:00', '12:30', 'Kamel Jendoubi', 'BUS-003', 22, 45, '[]'],
        ['Tozeur', 'Sousse', '2026-06-22', '10:00', '14:00', 'Nabil Trabelsi', 'BUS-001', 25, 50, '[]']
    ];
    
    for (const v of voyages) {
        insertStmt.run(v);
    }
    insertStmt.finalize();
    
    console.log('✅ Base de données SQLite initialisée');
    console.log(`📊 ${voyages.length} voyages ajoutés`);
});

// ============ ROUTES ============

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', database: 'SQLite', message: 'Serveur fonctionnel' });
});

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
    
    db.all(query, params, (err, voyages) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
        }
        
        const results = voyages.map(v => ({
            id: v.id,
            ville_depart: v.ville_depart,
            ville_arrivee: v.ville_arrivee,
            date: v.date_voyage,
            heure_depart: v.heure_depart,
            heure_arrivee: v.heure_arrivee,
            chauffeur_nom: v.chauffeur_nom,
            bus_immat: v.bus_immat,
            prix: v.prix,
            capacite: v.capacite,
            places_reservees: JSON.parse(v.places_reservees),
            places_libres: v.capacite - JSON.parse(v.places_reservees).length
        }));
        
        res.json(results);
    });
});

app.get('/api/voyages/prochains', (req, res) => {
    db.all(`SELECT * FROM voyages WHERE date_voyage >= date('now') ORDER BY date_voyage LIMIT 10`, [], (err, voyages) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(voyages);
    });
});

app.post('/api/reservations', (req, res) => {
    const { voyage_id, nom, cin, telephone, email, places, mode_paiement, total } = req.body;
    
    const numeroTicket = 'TKT-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
    const dateReservation = new Date().toISOString();
    
    // Sauvegarder la réservation
    db.run(`INSERT INTO reservations (numero_ticket, voyage_id, nom_passager, cin_passager, telephone, email, places, total, mode_paiement, date_reservation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [numeroTicket, voyage_id, nom, cin, telephone, email || '', JSON.stringify(places), total, mode_paiement, dateReservation],
        function(err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: err.message });
            }
            
            // Mettre à jour les places réservées
            db.get(`SELECT places_reservees FROM voyages WHERE id = ?`, [voyage_id], (err, row) => {
                let reserved = [];
                if (row && row.places_reservees) {
                    reserved = JSON.parse(row.places_reservees);
                }
                const newReserved = [...new Set([...reserved, ...places])];
                
                db.run(`UPDATE voyages SET places_reservees = ? WHERE id = ?`, [JSON.stringify(newReserved), voyage_id]);
            });
            
            res.json({
                success: true,
                message: 'Réservation confirmée',
                numero_ticket: numeroTicket,
                places: places
            });
        });
});

// Admin routes
app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body;
    if (email === 'admin@srt-tozeur.tn' && password === 'admin123') {
        res.json({ success: true, token: 'demo-token-' + Date.now() });
    } else {
        res.status(401).json({ error: 'Identifiants incorrects' });
    }
});

app.get('/api/admin/reservations', (req, res) => {
    db.all(`SELECT * FROM reservations ORDER BY date_reservation DESC`, [], (err, reservations) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(reservations);
    });
});

// Démarrer
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📦 Base de données: SQLite\n`);
});