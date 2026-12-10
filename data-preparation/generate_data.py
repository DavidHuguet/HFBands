#!/usr/bin/env python3
"""
HFBands Data Generation Script

Ce script récupère les données depuis PostgreSQL, les transforme et génère les fichiers JSON
pour le dashboard HFBands.

Version: v0.0.6 - Pie charts par pays et légendes
Date: 2024-12-09

Dépendances:
- psycopg2-binary (pour PostgreSQL)
"""

import re
import json
import os
import shutil
import sys
from datetime import datetime
from collections import Counter
import random

# Vérifier la disponibilité de psycopg2
try:
    import psycopg2
    from psycopg2.extras import DictCursor
    POSTGRES_AVAILABLE = True
except ImportError:
    POSTGRES_AVAILABLE = False

# Charger la configuration depuis un fichier externe (s'il existe)
CONFIG_FILE = os.path.join(os.path.dirname(__file__), "db_config.py")

# Configuration par défaut (pour le développement)
DB_CONFIG = {
    'host': 'localhost',
    'database': 'hfbands',
    'user': 'postgres',
    'password': 'votre_mot_de_passe',
    'port': 5432
}

# Charger la configuration depuis le fichier si elle existe
if os.path.exists(CONFIG_FILE):
    try:
        import importlib.util
        spec = importlib.util.spec_from_file_location("db_config", CONFIG_FILE)
        db_config_module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(db_config_module)
        DB_CONFIG = db_config_module.DB_CONFIG
        print(f"Configuration chargée depuis {CONFIG_FILE}")
    except Exception as e:
        print(f"Warning: Impossible de charger {CONFIG_FILE}: {e}")
        print("Utilisation de la configuration par défaut")

# Répertoires de sortie
DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "data")
ARCHIVE_DIR = os.path.join(os.path.dirname(__file__), "..", "dist", "data", "test")

# Configuration pour le développement (si PostgreSQL n'est pas disponible)
USE_POSTGRES = POSTGRES_AVAILABLE  # Passer à False pour utiliser le fichier sample
SAMPLE_FILE = os.path.join(os.path.dirname(__file__), "sample_data.txt")


def fetch_data_from_postgres(config):
    """Récupère les données depuis PostgreSQL"""
    if not POSTGRES_AVAILABLE:
        print("psycopg2 n'est pas installé. Installer avec: pip install psycopg2-binary")
        return None
    
    try:
        conn = psycopg2.connect(**config)
        cursor = conn.cursor(cursor_factory=DictCursor)
        
        # Récupérer tous les groupes avec leurs concerts, pays et styles
        query = """
        SELECT 
            b.txt_nameband as nom,
            COALESCE(c.txt_name_fr_country, 'Inconnu') as pays,
            COALESCE(s.txt_namestyle, 'Inconnu') as style,
            string_agg(DISTINCT EXTRACT(YEAR FROM co.concert_date)::text, ', ') as annees
        FROM hfbands_bands b
        LEFT JOIN hfbands_concert co ON b.pk_num_id_band = co.fk_num_id_band
        LEFT JOIN hfbands_country c ON b.fk_num_id_country = c.pk_num_id_country
        LEFT JOIN hfbands_styles s ON b.fk_num_id_style = s.pk_num_id_style
        WHERE b.txt_nameband IS NOT NULL
        GROUP BY b.txt_nameband, c.txt_name_fr_country, s.txt_namestyle
        ORDER BY b.txt_nameband
        """
        
        cursor.execute(query)
        results = cursor.fetchall()
        
        # Formater les données comme le format texte attendu
        lines = []
        for row in results:
            nom = row['nom']
            pays = row['pays']
            style = row['style']
            annees = row['annees'] if row['annees'] else ''
            lines.append(f"[{pays}] {nom} ({style})\tAnnées : {annees}")
        
        cursor.close()
        conn.close()
        
        return '\n'.join(lines)
        
    except Exception as e:
        print(f"Erreur de connexion à PostgreSQL: {e}")
        return None


def fetch_groupes_and_concerts_from_postgres(config):
    """Récupère les groupes et concerts depuis PostgreSQL"""
    if not POSTGRES_AVAILABLE:
        print("psycopg2 n'est pas installé. Installer avec: pip install psycopg2-binary")
        return [], []
    
    try:
        conn = psycopg2.connect(**config)
        cursor = conn.cursor(cursor_factory=DictCursor)
        
        # Récupérer les groupes
        query_groupes = """
        SELECT 
            b.txt_nameband as nom_groupe,
            COALESCE(c.txt_name_fr_country, 'Inconnu') as pays,
            COALESCE(s.txt_namestyle, 'Inconnu') as style
        FROM hfbands_bands b
        LEFT JOIN hfbands_country c ON b.fk_num_id_country = c.pk_num_id_country
        LEFT JOIN hfbands_styles s ON b.fk_num_id_style = s.pk_num_id_style
        WHERE b.txt_nameband IS NOT NULL
        GROUP BY b.txt_nameband, c.txt_name_fr_country, s.txt_namestyle
        ORDER BY b.txt_nameband
        """
        
        cursor.execute(query_groupes)
        groupes_results = cursor.fetchall()
        
        groupes = []
        for row in groupes_results:
            groupes.append({
                'nom_groupe': row['nom_groupe'],
                'pays': row['pays'],
                'style': row['style']
            })
        
        # Récupérer les concerts
        query_concerts = """
        SELECT 
            b.txt_nameband as nom_groupe,
            COALESCE(c.txt_name_fr_country, 'Inconnu') as pays,
            COALESCE(s.txt_namestyle, 'Inconnu') as style,
            co.concert_date as date
        FROM hfbands_concert co
        JOIN hfbands_bands b ON co.fk_num_id_band = b.pk_num_id_band
        LEFT JOIN hfbands_country c ON b.fk_num_id_country = c.pk_num_id_country
        LEFT JOIN hfbands_styles s ON b.fk_num_id_style = s.pk_num_id_style
        WHERE co.concert_date IS NOT NULL
        ORDER BY co.concert_date, b.txt_nameband
        """
        
        cursor.execute(query_concerts)
        concerts_results = cursor.fetchall()
        
        concerts = []
        for row in concerts_results:
            concerts.append({
                'nom_groupe': row['nom_groupe'],
                'pays': row['pays'],
                'style': row['style'],
                'date': row['date'].isoformat() if row['date'] else None
            })
        
        cursor.close()
        conn.close()
        
        return groupes, concerts
        
    except Exception as e:
        print(f"Erreur de récupération des données depuis PostgreSQL: {e}")
        return [], []


def fetch_recommandations_from_postgres(config):
    """Récupère les recommandations depuis la vue hfbands_view_bandrecommandation"""
    if not POSTGRES_AVAILABLE:
        print("psycopg2 n'est pas installé. Installer avec: pip install psycopg2-binary")
        return []
    
    try:
        conn = psycopg2.connect(**config)
        cursor = conn.cursor(cursor_factory=DictCursor)
        
        # Récupérer les recommandations depuis la vue
        query = """
        SELECT 
            band1,
            COALESCE(style1, 'Inconnu') as style1,
            band2,
            COALESCE(style2, 'Inconnu') as style2,
            relation
        FROM hfbands_view_bandrecommandation
        """
        
        cursor.execute(query)
        results = cursor.fetchall()
        
        # Formater les recommandations
        recommandations = []
        for row in results:
            recommandations.append({
                'band1': row['band1'],
                'style1': row['style1'],
                'band2': row['band2'],
                'style2': row['style2'],
                'relation': row['relation']
            })
        
        cursor.close()
        conn.close()
        
        return recommandations
        
    except Exception as e:
        print(f"Erreur lors de la récupération des recommandations: {e}")
        return []


def fetch_data_from_file(filepath):
    """Récupère les données depuis un fichier local"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        return content
    except Exception as e:
        print(f"Erreur lors de la lecture du fichier: {e}")
        return None


def parse_raw_data(content):
    """Parse les données brutes pour extraire les groupes"""
    # Expression régulière pour extraire les informations
    # Format: [Pays] Nom_du_groupe (Style)    Années : année1, année2,...
    pattern = r'\[(.*?)\]\s+(.*?)\s*\((.*?)\)\s*Années\s*:\s*(.*)'
    
    groupes = []
    lines = content.strip().split('\n')
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        match = re.match(pattern, line)
        if match:
            pays = match.group(1).strip()
            nom_groupe = match.group(2).strip()
            style = match.group(3).strip()
            annees_str = match.group(4).strip()
            
            # Nettoyer le nom du groupe
            nom_groupe = nom_groupe.replace('()', '').strip()
            
            # Extraire les années
            annees = [int(a.strip()) for a in annees_str.split(',') if a.strip()]
            
            groupes.append({
                'nom_groupe': nom_groupe,
                'pays': pays,
                'style': style,
                'annees': annees
            })
        else:
            # Essayer un format alternatif
            alt_pattern = r'\[(.*?)\]\s+(.*?)\s*Années\s*:\s*(.*)'
            match = re.match(alt_pattern, line)
            if match:
                pays = match.group(1).strip()
                nom_groupe = match.group(2).strip()
                annees_str = match.group(3).strip()
                
                # Extraire le style s'il est présent après le nom
                style_match = re.search(r'\((.*?)\)', nom_groupe)
                if style_match:
                    style = style_match.group(1).strip()
                    nom_groupe = nom_groupe[:style_match.start()].strip()
                else:
                    style = 'Inconnu'
                
                annees = [int(a.strip()) for a in annees_str.split(',') if a.strip()]
                
                groupes.append({
                    'nom_groupe': nom_groupe,
                    'pays': pays,
                    'style': style,
                    'annees': annees
                })
            else:
                print(f"Ligne non parseable: {line}")
    
    return groupes


def archive_existing_files():
    """Archive les fichiers JSON existants"""
    archive_dir = ARCHIVE_DIR
    data_dir = DATA_DIR
    
    # Créer le répertoire d'archive
    os.makedirs(archive_dir, exist_ok=True)
    
    # Lister les fichiers JSON dans public/data
    if os.path.exists(data_dir):
        json_files = [f for f in os.listdir(data_dir) if f.endswith('.json')]
        
        for file in json_files:
            src_path = os.path.join(data_dir, file)
            dest_path = os.path.join(archive_dir, file)
            
            # Vérifier si le fichier existe déjà dans l'archive
            if os.path.exists(dest_path):
                # Ajouter un timestamp pour éviter les conflits
                timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                dest_path = os.path.join(archive_dir, f"{timestamp}_{file}")
            
            # Copier le fichier
            shutil.copy2(src_path, dest_path)
            print(f"Archivé: {file} -> {dest_path}")


def generate_json_files(groupes, output_dir, concerts_data=None, recommandations_data=None):
    """Génère tous les fichiers JSON nécessaires"""
    # Créer le répertoire de sortie
    os.makedirs(output_dir, exist_ok=True)
    
    # Générer la programmation
    programmation = []
    if concerts_data:
        # Utiliser les concerts depuis la base de données
        for concert in concerts_data:
            programmation.append({
                'date': concert['date'],
                'scene': concert.get('scene', ''),
                'nom_groupe': concert['nom_groupe'],
                'style': concert.get('style', ''),
                'pays': concert.get('pays', '')
            })
    else:
        # Générer à partir des groupes
        for g in groupes:
            for annee in g['annees']:
                # Générer des scènes aléatoires parmi celles du Hellfest
                scenes = ['Mainstage 1', 'Mainstage 2', 'Warzone', 'Valley', 'Temple', 'Altar']
                scene = random.choice(scenes)
                # Générer une date aléatoire en juin
                jour = random.randint(15, 22)
                date = f"{annee}-06-{jour:02d}"
                programmation.append({
                    'date': date,
                    'scene': scene,
                    'nom_groupe': g['nom_groupe'],
                    'style': g['style'],
                    'pays': g['pays']
                })
    
    # Générer les répartitions
    style_counts = Counter([g['style'] for g in groupes])
    pays_counts = Counter([g['pays'] for g in groupes])
    
    repartitions = {
        'styles': [{'label': style, 'value': count} for style, count in style_counts.most_common()],
        'pays': [{'label': pays, 'value': count} for pays, count in pays_counts.most_common()]
    }
    
    # Générer le top groupes (basé sur le nombre de concerts)
    groupe_concerts = Counter()
    if concerts_data:
        for concert in concerts_data:
            groupe_concerts[concert['nom_groupe']] += 1
    else:
        for g in groupes:
            groupe_concerts[g['nom_groupe']] = len(g.get('annees', []))
    
    top_groupes = [{'label': nom, 'value': count} for nom, count in groupe_concerts.most_common(20)]
    
    # Générer les styles
    styles = []
    style_id = 1
    for style, count in style_counts.most_common():
        styles.append({
            'id_style': style_id,
            'style': style,
            'style_parent': None,
            'nb_groupes': count
        })
        style_id += 1
    
    # Générer concerts par année
    annees_counts = Counter()
    if concerts_data:
        for concert in concerts_data:
            annee = int(concert['date'].split('-')[0])
            annees_counts[annee] += 1
    else:
        for g in groupes:
            for annee in g['annees']:
                annees_counts[annee] += 1
    
    concerts_annee = [{'annee': annee, 'nb_concerts': count} for annee, count in sorted(annees_counts.items())]
    
    # Générer les KPIs
    total_concerts = len(concerts_data) if concerts_data else sum(len(g['annees']) for g in groupes)
    total_groupes = len(groupes)
    total_pays = len(pays_counts)
    total_styles = len(style_counts)
    
    kpis = {
        'nb_concerts': total_concerts,
        'nb_groupes': total_groupes,
        'nb_scenes': 6  # Nombre de scènes au Hellfest (Mainstage 1, Mainstage 2, Warzone, Valley, Temple, Altar)
    }
    
    # Générer charge-scenes.json
    scenes_hellfest = ['Mainstage 1', 'Mainstage 2', 'Warzone', 'Valley', 'Temple', 'Altar']
    heures = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']
    
    # Générer une grille fictive de charge par scène et par heure
    grid = []
    for heure in heures:
        grid.append({
            'heure': heure,
            'values': [random.randint(0, 100) for _ in range(len(scenes_hellfest))]
        })
    
    charge_scenes = {
        'scenes': scenes_hellfest,
        'heures': heures,
        'grid': grid
    }
    
    # Générer concerts-jour.json (répartition par jour de la semaine)
    jours_semaine = ['Vendredi', 'Samedi', 'Dimanche']
    concerts_par_jour = []
    total = len(programmation)
    valeurs_precedentes = []
    for i, jour in enumerate(jours_semaine):
        # Distribuer les concerts de manière aléatoire
        if i < len(jours_semaine) - 1:
            valeur = random.randint(int(total * 0.25), int(total * 0.40))
        else:
            valeur = total - sum(valeurs_precedentes)
        valeur = max(valeur, 0)
        valeurs_precedentes.append(valeur)
        concerts_par_jour.append({'label': jour, 'value': valeur})
    
    # Générer mode.json
    mode_data = {'mode': 'production'}
    
    # Sauvegarder les fichiers
    files = {
        'programmation.json': programmation,
        'repartitions.json': repartitions,
        'top-groupes.json': top_groupes,
        'styles.json': styles,
        'recommandations.json': recommandations_data or [],  # Utiliser les recommandations passées en paramètre
        'concerts-annee.json': concerts_annee,
        'concerts-jour.json': concerts_par_jour,
        'kpis.json': kpis,
        'charge-scenes.json': charge_scenes,
        'mode.json': mode_data
    }
    
    for filename, data in files.items():
        filepath = os.path.join(output_dir, filename)
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"Généré: {filename}")
    
    return files


def main():
    """Exécute le pipeline complet"""
    print("=" * 60)
    print("HFBands Data Generation Pipeline")
    print("=" * 60 + "\n")
    
    # 1. Récupérer les données
    if USE_POSTGRES:
        if not POSTGRES_AVAILABLE:
            print("ERREUR: psycopg2 n'est pas installé. Impossible de se connecter à PostgreSQL.")
            print("Installer avec: pip install psycopg2-binary")
            sys.exit(1)
        
        print("1. Connexion à PostgreSQL...")
        print(f"   Base de données: {DB_CONFIG['database']}@{DB_CONFIG['host']}")
        groupes, concerts_data = fetch_groupes_and_concerts_from_postgres(DB_CONFIG)
        recommandations_data = fetch_recommandations_from_postgres(DB_CONFIG)
        print(f"✓ Données récupérées depuis PostgreSQL: {len(groupes)} groupes, {len(concerts_data)} concerts, {len(recommandations_data)} recommandations\n")
    else:
        print(f"1. Récupération des données depuis le fichier {SAMPLE_FILE}...")
        raw_content = fetch_data_from_file(SAMPLE_FILE)
        
        if not raw_content:
            print("Échec: Impossible de récupérer les données")
            sys.exit(1)
        
        print(f"✓ Données récupérées: {len(raw_content)} caractères\n")
        
        # 2. Parser les données
        print("2. Parsing des données...")
        groupes = parse_raw_data(raw_content)
        concerts_data = []
        recommandations_data = []
        print(f"✓ Données parsées: {len(groupes)} groupes\n")
    
    # 3. Archiver les anciens fichiers
    print("3. Archivage des anciens fichiers...")
    archive_existing_files()
    print("✓ Ancien fichiers archivés\n")
    
    # 4. Générer les nouveaux fichiers
    print("4. Génération des nouveaux fichiers JSON...")
    files = generate_json_files(groupes, DATA_DIR, concerts_data, recommandations_data)
    print("✓ Nouveaux fichiers JSON générés\n")
    
    # 5. Résumé
    print("=" * 60)
    print("PIPELINE TERMINÉ AVEC SUCCÈS")
    print("=" * 60 + "\n")
    
    nb_concerts = len(concerts_data) if concerts_data else sum(len(g['annees']) for g in groupes)
    print(f"Groupes importés: {len(groupes)}")
    print(f"Concerts: {nb_concerts}")
    print(f"Recommandations: {len(recommandations_data) if recommandations_data else 0}")
    print(f"Styles: {len(set(g['style'] for g in groupes))}")
    print(f"Pays: {len(set(g['pays'] for g in groupes))}\n")
    
    print("Fichiers générés:")
    for filename in files.keys():
        filepath = os.path.join(DATA_DIR, filename)
        size = os.path.getsize(filepath)
        print(f"  - {filename} ({size} octets)")
    
    print("\nFichiers archivés dans:", ARCHIVE_DIR)


if __name__ == "__main__":
    main()
