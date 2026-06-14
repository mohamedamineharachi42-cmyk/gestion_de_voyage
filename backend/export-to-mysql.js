const sqlite3 = require('sqlite3').verbose();
const mysql = require('mysql2');

// Connexion SQLite
const sqlite = new sqlite3.Database('./transport.db');

// Connexion MySQL
const mysqlDb = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'transport_srt'
});

mysqlDb.connect();

// Vider les tables d'abord
mysqlDb.query('DELETE FROM reservations', () => {});
mysqlDb.query('DELETE FROM voyages', () => {});

// Exporter voyages
sqlite.all("SELECT * FROM voyages", [], (err, voyages) => {
    voyages.forEach(v => {
        mysqlDb.query(
            "INSERT INTO voyages (id, ville_depart, ville_arrivee, date_voyage, heure_depart, heure_arrivee, chauffeur_nom, bus_immat, prix, capacite, places_reservees) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [v.id, v.ville_depart, v.ville_arrivee, v.date, v.heure_depart, v.heure_arrivee, v.chauffeur_nom, v.bus_immat, v.prix, v.capacite, v.places_reservees]
        );
    });
    console.log('✅ Voyages exportés');
});

// Exporter reservations
sqlite.all("SELECT * FROM reservations", [], (err, reservations) => {
    reservations.forEach(r => {
        mysqlDb.query(
            "INSERT INTO reservations (id, numero_ticket, voyage_id, nom_passager, cin_passager, telephone, email, places, total, mode_paiement, date_reservation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [r.id, r.numero_ticket, r.voyage_id, r.nom_passager, r.cin_passager, r.telephone, r.email, r.places, r.total, r.mode_paiement, r.date_reservation]
        );
    });
    console.log('✅ Réservations exportées');
    mysqlDb.end();
});