#!/usr/bin/env python3
"""
Ajoute les 8 groupes manquants dans hfbands_bands
"""

import psycopg2
import sys

# Charger la configuration
sys.path.insert(0, '/home/david-archi-volt/Code/HFBands')
import importlib.util
spec = importlib.util.spec_from_file_location("db_config", "/home/david-archi-volt/Code/HFBands/data-preparation/db_config.py")
db_config_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(db_config_module)
DB_CONFIG = db_config_module.DB_CONFIG

# Liste des groupes à ajouter avec leurs informations
# Format: (nom, pays, style, fk_num_id_country)
# Pays: Suisse(210), France(75), États-Unis(231), Suède(209)
GROUPS_TO_ADD = [
    ('69 Chambers', 210, 'Ska / Reggae', None),
    ('8°6 Crew', 75, 'Ska / Reggae', None),
    ('Anal Cunt', 231, None, None),
    ('Animosity', 231, None, None),
    ('Dornfall', 75, None, None),
    ('Primate', 231, None, None),
    ('Seven Sisters Of Sleep', 231, None, None),
    ('Terra Tenebrosa', 209, None, None),
]

def get_country_id(conn, country_name):
    """Trouve l'ID d'un pays"""
    cursor = conn.cursor()
    cursor.execute("""
        SELECT pk_num_id_country 
        FROM hfbands_country 
        WHERE txt_name_fr_country = %s
    """, (country_name,))
    result = cursor.fetchone()
    cursor.close()
    return result[0] if result else None

def get_style_id(conn, style_name):
    """Trouve l'ID d'un style (ou retourne None)"""
    if not style_name:
        return None
    cursor = conn.cursor()
    cursor.execute("""
        SELECT pk_num_id_style 
        FROM hfbands_styles 
        WHERE LOWER(txt_namestyle) = LOWER(%s)
    """, (style_name,))
    result = cursor.fetchone()
    cursor.close()
    return result[0] if result else None

def get_next_band_id(conn):
    """Récupère le prochain ID pour un groupe"""
    cursor = conn.cursor()
    cursor.execute("SELECT COALESCE(MAX(pk_num_id_band), 0) + 1 FROM hfbands_bands")
    result = cursor.fetchone()[0]
    cursor.close()
    return result

def add_missing_bands():
    """Ajoute les groupes manquants"""
    print("Connexion à la base de données...")
    conn = psycopg2.connect(**DB_CONFIG)
    
    try:
        cursor = conn.cursor()
        
        # Obtenir le prochain ID
        start_id = get_next_band_id(conn)
        print(f"Prochain ID disponible: {start_id}")
        
        added_count = 0
        for nom, country_fk, style, _ in GROUPS_TO_ADD:
            # Trouver le style
            style_id = None
            if style:
                # Essayer le style complet ou partie
                for style_part in [style, style.split('/')[0].strip()]:
                    style_id = get_style_id(conn, style_part)
                    if style_id:
                        break
                if not style_id:
                    print(f"  ⚠️  Style non trouvé pour {nom}: {style}")
            
            # Insérer le groupe
            cursor.execute("""
                INSERT INTO hfbands_bands 
                (pk_num_id_band, txt_nameband, fk_num_id_country, fk_num_id_style, fk_num_id_notoriety)
                VALUES (%s, %s, %s, %s, NULL)
            """, (start_id, nom, country_fk, style_id))
            
            print(f"  ✓ Ajouté: {nom} (ID: {start_id}, Pays: {country_fk}, Style: {style_id})")
            start_id += 1
            added_count += 1
        
        conn.commit()
        
        print(f"\n✅ {added_count} groupes ajoutés avec succès!")
        
        # Vérification
        cursor.execute("""
            SELECT pk_num_id_band, txt_nameband, fk_num_id_country, fk_num_id_style
            FROM hfbands_bands 
            WHERE txt_nameband IN (%s)
            ORDER BY pk_num_id_band DESC
            LIMIT 10
        """, (', '.join(f"'{g[0]}'" for g in GROUPS_TO_ADD),))
        
        results = cursor.fetchall()
        print("\nVérification:")
        for row in results:
            print(f"  ID {row[0]}: {row[1]} (Pays: {row[2]}, Style: {row[3]})")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        conn.rollback()
        print(f"\n❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    add_missing_bands()
