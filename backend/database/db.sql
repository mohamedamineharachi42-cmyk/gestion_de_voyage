-- Créer la base de données
CREATE DATABASE IF NOT EXISTS transport_srt;
USE transport_srt;

-- Table lignes
CREATE TABLE IF NOT EXISTS lignes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code_ligne VARCHAR(20) UNIQUE NOT NULL,
    ville_depart VARCHAR(100) NOT NULL,
    ville_arrivee VARCHAR(100) NOT NULL,
    duree_minutes INT NOT NULL,
    prix_base DECIMAL(10,2) NOT NULL,
    actif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table bus
CREATE TABLE IF NOT EXISTS bus (
    id INT PRIMARY KEY AUTO_INCREMENT,
    numero_immat VARCHAR(20) UNIQUE NOT NULL,
    marque VARCHAR(50),
    modele VARCHAR(50),
    capacite INT NOT NULL,
    statut ENUM('actif', 'maintenance', 'hors_service') DEFAULT 'actif'
);

-- Table utilisateurs (chauffeurs + admins)
CREATE TABLE IF NOT EXISTS utilisateurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(50) NOT NULL,
    prenom VARCHAR(50) NOT NULL,
    cin VARCHAR(20) UNIQUE NOT NULL,
    numero_permis VARCHAR(30),
    expiry_permis DATE,
    telephone VARCHAR(20),
    email VARCHAR(100),
    mot_de_passe VARCHAR(255),
    role ENUM('admin', 'chauffeur') DEFAULT 'chauffeur',
    statut ENUM('actif', 'inactif') DEFAULT 'actif'
);

-- Table voyages
CREATE TABLE IF NOT EXISTS voyages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ligne_id INT NOT NULL,
    bus_id INT NOT NULL,
    chauffeur_id INT NOT NULL,
    date_voyage DATE NOT NULL,
    heure_depart TIME NOT NULL,
    heure_arrivee TIME NOT NULL,
    prix_applique DECIMAL(10,2),
    statut ENUM('programme', 'complet', 'termine', 'annule') DEFAULT 'programme',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ligne_id) REFERENCES lignes(id),
    FOREIGN KEY (bus_id) REFERENCES bus(id),
    FOREIGN KEY (chauffeur_id) REFERENCES utilisateurs(id)
);

-- Table passagers
CREATE TABLE IF NOT EXISTS passagers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(50) NOT NULL,
    prenom VARCHAR(50),
    cin VARCHAR(20) NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table tickets
CREATE TABLE IF NOT EXISTS tickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    numero_ticket VARCHAR(50) UNIQUE NOT NULL,
    voyage_id INT NOT NULL,
    passager_id INT NOT NULL,
    place_number INT NOT NULL,
    prix_paye DECIMAL(10,2) NOT NULL,
    mode_paiement ENUM('carte', 'edahabia', 'espece') NOT NULL,
    statut ENUM('paye', 'annule', 'rembourse') DEFAULT 'paye',
    date_reservation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voyage_id) REFERENCES voyages(id),
    FOREIGN KEY (passager_id) REFERENCES passagers(id),
    UNIQUE KEY unique_place_voyage (voyage_id, place_number)
);

-- Insertion des données de test
INSERT INTO lignes (code_ligne, ville_depart, ville_arrivee, duree_minutes, prix_base) VALUES
('TN-TOZ-001', 'Tozeur', 'Tunis', 360, 35),
('TN-TOZ-002', 'Tozeur', 'Sfax', 210, 22),
('TN-TOZ-003', 'Tozeur', 'Sousse', 240, 25),
('TN-TUN-001', 'Tunis', 'Tozeur', 360, 35),
('TN-TUN-002', 'Tunis', 'Sfax', 270, 25),
('TN-TUN-003', 'Tunis', 'Sousse', 120, 18);

INSERT INTO bus (numero_immat, marque, modele, capacite) VALUES
('BUS-001', 'Mercedes', 'Tourismo', 50),
('BUS-002', 'MAN', 'Lion\'s Coach', 50),
('BUS-003', 'Iveco', 'Magelys', 45),
('BUS-004', 'Scania', 'Interlink', 52);

INSERT INTO utilisateurs (nom, prenom, cin, numero_permis, telephone, role) VALUES
('Ben Salem', 'Ali', '12345678', 'P12345', '98765432', 'chauffeur'),
('Gharbi', 'Mohamed', '87654321', 'P67890', '12345678', 'chauffeur'),
('Jendoubi', 'Kamel', '11112222', 'P11111', '55667788', 'chauffeur'),
('Admin', 'System', '00000000', NULL, '00000000', 'admin');

INSERT INTO voyages (ligne_id, bus_id, chauffeur_id, date_voyage, heure_depart, heure_arrivee, prix_applique) VALUES
(1, 1, 1, CURDATE(), '07:00', '13:00', 35),
(1, 2, 2, CURDATE(), '14:00', '20:00', 35),
(4, 1, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '08:00', '14:00', 35),
(4, 2, 2, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '15:00', '21:00', 35),
(2, 3, 3, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '09:00', '12:30', 22),
(5, 1, 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '10:00', '14:30', 25);

-- Afficher les résultats
SELECT '✅ Base de données créée avec succès!' as message;
SELECT COUNT(*) as total_lignes FROM lignes;
SELECT COUNT(*) as total_bus FROM bus;
SELECT COUNT(*) as total_chauffeurs FROM utilisateurs WHERE role = 'chauffeur';
SELECT COUNT(*) as total_voyages FROM voyages;