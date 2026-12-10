#!/usr/bin/env python3
"""
Import des concerts réels depuis groupesHFweb.txt

Ce script lit le fichier groupesHFweb.txt, parse les données,
et insère un concert par groupe/année dans hfbands_concert
avec la date au 01 janvier de chaque année.

Normalisation des noms pour gérer :
- Accents et caractères spéciaux (é, è, ä, ö, ÿ, etc.)
- Parenthèses et leur contenu
- Espaces et ponctuation
"""

import psycopg2
import re
import os
import sys
import unicodedata

# Charger la configuration
sys.path.insert(0, '/home/david-archi-volt/Code/HFBands')
import importlib.util
spec = importlib.util.spec_from_file_location("db_config", "/home/david-archi-volt/Code/HFBands/data-preparation/db_config.py")
db_config_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(db_config_module)
DB_CONFIG = db_config_module.DB_CONFIG

# Chemin du fichier source
SOURCE_FILE = '/home/david-archi-volt/Code/HFBands/dist/data/sources/groupesHFweb.txt'

# Expression régulière pour parser les lignes
# Format: [Pays] Nom_du_groupe (Style)	Années : année1, année2, ...
PATTERN = r'\[(.*?)\]\s+(.+?)\s*\((.*?)\)\s*\tAnnées\s*:\s*(.*)'

# Expression régulière simplifiée (si le style n'est pas toujours présent)
PATTERN_NO_STYLE = r'\[(.*?)\]\s+(.+?)\s*\tAnnées\s*:\s*(.*)'


def normalize_name(name):
    """
    Normalise un nom de groupe pour la comparaison.
    
    - Enlève les accents et caractères spéciaux
    - Enlève les parenthèses et leur contenu
    - Met en minuscules
    - Enlève les espaces multiples
    - Enlève les caractères non alphanumériques (sauf espaces et tirets)
    """
    if not name:
        return ""
    
    # 1. NFC normalisation (décompose les caractères combinés)
    name = unicodedata.normalize('NFKD', name)
    
    # 2. Enlève les accents
    name = ''.join(c for c in name if not unicodedata.combining(c))
    
    # 3. Enlève les parenthèses et leur contenu
    name = re.sub(r'\([^)]*\)', '', name)
    
    # 4. Remplace les caractères spéciaux par leur équivalent simple
    # Caractères nordiques et autres
    replacements = {
        'æ': 'ae', 'Æ': 'AE',
        'œ': 'oe', 'Œ': 'OE',
        'ß': 'ss',
        'ø': 'o', 'Ø': 'O',
        'å': 'a', 'Å': 'A',
        'ð': 'd', 'Ð': 'D',
        'þ': 'th', 'Þ': 'TH',
        '•': '',
        '†': '',
        '±': '',
        '≤': '',
        '°': '',
        '’': "'",
        '“': "'",
        '”': "'",
    }
    
    for old, new in replacements.items():
        name = name.replace(old, new)
    
    # 5. Garde seulement alphanumériques, espaces, tirets, apostrophes
    name = re.sub(r"[^\w\s'-]", '', name)
    
    # 6. Met en minuscules
    name = name.lower()
    
    # 7. Enlève les espaces multiples
    name = re.sub(r'\s+', ' ', name).strip()
    
    # 8. Enlève les tirets et apostrophes en trop
    name = re.sub(r"['-]+\s*", ' ', name).strip()
    
    return name

def parse_source_file(filepath):
    """Parse le fichier source pour extraire groupes et années"""
    groupes_data = []
    
    with open(filepath, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            
            # Essayer avec le pattern complet (avec style)
            match = re.match(PATTERN, line)
            if match:
                pays = match.group(1).strip()
                nom_groupe = match.group(2).strip()
                style = match.group(3).strip()
                annees_str = match.group(4).strip()
                
                # Nettoyer le nom du groupe : enlever les parenthèses vides ou avec du contenu
                # Si le nom est entre parenthèses, extraire le contenu
                if nom_groupe.startswith('(') and nom_groupe.endswith(')'):
                    nom_groupe = nom_groupe[1:-1].strip()
                else:
                    nom_groupe = nom_groupe.replace('()', '').strip()
                
                # Extraire les années
                annees = [int(a.strip()) for a in annees_str.split(',') if a.strip()]
                
                groupes_data.append({
                    'pays': pays,
                    'nom': nom_groupe,
                    'style': style,
                    'annees': annees
                })
            else:
                # Essayer sans style
                match = re.match(PATTERN_NO_STYLE, line)
                if match:
                    pays = match.group(1).strip()
                    nom_groupe = match.group(2).strip()
                    annees_str = match.group(3).strip()
                    
                    # Nettoyer le nom : enlever les parenthèses
                    if nom_groupe.startswith('(') and nom_groupe.endswith(')'):
                        nom_groupe = nom_groupe[1:-1].strip()
                    else:
                        nom_groupe = nom_groupe.replace('()', '').strip()
                    
                    # Extraire le style s'il est présent dans le nom
                    style_match = re.search(r'\((.*?)\)', nom_groupe)
                    if style_match:
                        style = style_match.group(1).strip()
                        nom_groupe = nom_groupe[:style_match.start()].strip()
                    else:
                        style = None
                    
                    annees = [int(a.strip()) for a in annees_str.split(',') if a.strip()]
                    
                    groupes_data.append({
                        'pays': pays,
                        'nom': nom_groupe,
                        'style': style,
                        'annees': annees
                    })
                else:
                    print(f"⚠️  Ligne non parseable: {line}")
    
    return groupes_data

def get_band_id(conn, nom_groupe, normalized_name=None):
    """Trouve l'ID d'un groupe dans la base (avec normalisation)"""
    cursor = conn.cursor()
    
    # Si on a déjà le nom normalisé, l'utiliser
    if normalized_name is None:
        normalized_name = normalize_name(nom_groupe)
    
    # D'abord essayer une correspondance exacte
    cursor.execute("""
        SELECT pk_num_id_band, txt_nameband 
        FROM hfbands_bands 
        WHERE txt_nameband = %s
    """, (nom_groupe,))
    result = cursor.fetchone()
    if result:
        cursor.close()
        return result[0]
    
    # Sinon, essayer avec la normalisation
    cursor.execute("""
        SELECT pk_num_id_band, txt_nameband 
        FROM hfbands_bands 
        WHERE normalize_name(txt_nameband) = %s
    """, (normalized_name,))
    result = cursor.fetchone()
    
    cursor.close()
    return result[0] if result else None


def register_normalize_function(conn):
    """Enregistre la fonction de normalisation dans PostgreSQL"""
    cursor = conn.cursor()
    cursor.execute("""
        CREATE OR REPLACE FUNCTION normalize_name(text) RETURNS text AS $$
        DECLARE
            result text;
        BEGIN
            -- Convertir en lowercase
            result := lower($1);
            
            -- Enlève les accents
            result := convert_from(convert_to($1, 'LATIN1'), 'UTF8');
            
            -- Enlève les parenthèses et leur contenu
            result := regexp_replace(result, '\([^)]*\)', '', 'g');
            
            -- Enlève les caractères spéciaux (sauf lettres, chiffres, espaces, tirets)
            result := regexp_replace(result, '[^a-z0-9\s\-]', '', 'g');
            
            -- Remplace les espaces multiples
            result := regexp_replace(result, '\s+', ' ', 'g');
            
            -- Enlève les tirets en trop
            result := regexp_replace(result, '[\-]+\s*', ' ', 'g');
            
            -- Trim
            result := trim(result);
            
            RETURN result;
        END;
        $$ LANGUAGE plpgsql;
    """)
    conn.commit()
    cursor.close()

def load_bands_with_normalized_names(conn):
    """Charge tous les groupes de la base avec leur nom normalisé"""
    """Charge tous les groupes de la base avec leur nom normalisé"""
    cursor = conn.cursor()
    cursor.execute("""
        SELECT pk_num_id_band, txt_nameband 
        FROM hfbands_bands 
        WHERE txt_nameband IS NOT NULL
    """)
    bands = cursor.fetchall()
    cursor.close()
    
    # Créer un dictionnaire normalisé -> (band_id, nom_original)
    bands_dict = {}
    for band_id, name in bands:
        normalized = normalize_name(name)
        # Si déjà présent, garder le premier (ou on pourrait faire un choix plus intelligent)
        if normalized not in bands_dict:
            bands_dict[normalized] = (band_id, name)
        # else: print(f"Conflit: {name} et {bands_dict[normalized][1]} -> {normalized}")
    
    return bands_dict


def import_concerts():
    """Import les concerts depuis le fichier source"""
    print("Lecture du fichier source...")
    groupes_data = parse_source_file(SOURCE_FILE)
    print(f"  Lignes parsées: {len(groupes_data)}")
    
    print("\nConnexion à la base de données...")
    conn = psycopg2.connect(**DB_CONFIG)
    
    try:
        cursor = conn.cursor()
        
        # Vider la table
        print("Vidage de la table hfbands_concert...")
        cursor.execute("TRUNCATE TABLE hfbands_concert RESTART IDENTITY")
        conn.commit()
        
        # Charger tous les groupes de la base avec leur nom normalisé
        print("Chargement des groupes de la base...")
        bands_dict = load_bands_with_normalized_names(conn)
        print(f"  Groupes chargés: {len(bands_dict)}")
        
        # Préparer les inserts
        print("\nImport des concerts...")
        total_concerts = 0
        total_groupes = 0
        groupes_trouves = 0
        groupes_non_trouves = []
        
        # Commencer à l'ID 1
        concert_id = 1
        
        for groupe in groupes_data:
            nom = groupe['nom']
            annees = groupe['annees']
            
            # Normaliser le nom
            normalized = normalize_name(nom)
            
            # Trouver l'ID du groupe dans le dictionnaire
            band_info = bands_dict.get(normalized)
            
            total_groupes += 1
            
            if band_info is None:
                groupes_non_trouves.append(nom)
                print(f"  ⚠️  Groupe non trouvé: {nom} (normalisé: {normalized})")
                
                # Essayer de trouver avec une correspondance partielle
                found = False
                for norm_key, (bid, bname) in bands_dict.items():
                    if normalized in norm_key or norm_key in normalized:
                        band_info = (bid, bname)
                        found = True
                        break
                
                if not found:
                    continue
            
            band_id = band_info[0]
            groupes_trouves += 1
            
            # Insérer un concert par année
            for annee in annees:
                # Date au 01 janvier
                date_concert = f"{annee}-01-01"
                
                cursor.execute("""
                    INSERT INTO hfbands_concert 
                    (pk_num_id_concert, fk_num_id_band, fk_num_id_scene, concert_date, concert_begintime, concert_endtime, "TMP_txt_nom_band", "TMPscene")
                    VALUES (%s, %s, NULL, %s, NULL, NULL, %s, NULL)
                """, (concert_id, band_id, date_concert, nom))
                
                concert_id += 1
                total_concerts += 1
        
        conn.commit()
        
        print(f"\n✅ Import terminé!")
        print(f"   Groupes lus: {total_groupes}")
        print(f"   Groupes trouvés: {groupes_trouves}")
        print(f"   Concerts insérés: {total_concerts}")
        
        if groupes_non_trouves:
            print(f"\n⚠️  Groupes non trouvés dans la base ({len(groupes_non_trouves)}):")
            for nom in groupes_non_trouves[:20]:  # Afficher les 20 premiers
                print(f"   - {nom}")
            if len(groupes_non_trouves) > 20:
                print(f"   ... et {len(groupes_non_trouves) - 20} autres")
        
        # Vérification
        cursor.execute("SELECT COUNT(*) FROM hfbands_concert")
        final_count = cursor.fetchone()[0]
        print(f"\nVérification: {final_count} concerts dans la table")
        
        # Exemples
        cursor.execute("""
            SELECT c.pk_num_id_concert, b.txt_nameband, c.concert_date
            FROM hfbands_concert c
            JOIN hfbands_bands b ON c.fk_num_id_band = b.pk_num_id_band
            ORDER BY RANDOM() LIMIT 10
        """)
        examples = cursor.fetchall()
        print("\nExemples de concerts importés:")
        for ex in examples:
            print(f"  {ex[1]} - {ex[2]}")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        conn.rollback()
        print(f"\n❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    import_concerts()
