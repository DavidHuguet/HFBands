#!/usr/bin/env python3
"""
Script optimisé pour peupler la table hfbands_concert avec des données réalistes.
Utilise une seule transaction et des grands lots pour être rapide.
"""

import psycopg2
import random
from datetime import datetime, time, timedelta
import sys

# Charger la configuration
sys.path.insert(0, '/home/david-archi-volt/Code/HFBands')
import importlib.util
spec = importlib.util.spec_from_file_location("db_config", "/home/david-archi-volt/Code/HFBands/data-preparation/db_config.py")
db_config_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(db_config_module)
DB_CONFIG = db_config_module.DB_CONFIG

# Configuration des concerts
YEARS = list(range(2002, 2027))  # Années du Hellfest
CONCERT_DAYS = list(range(14, 24))  # Jours en juin

# Heures typiques de concert au Hellfest (en minutes depuis minuit)
CONCERT_MINUTES = list(range(0, 24*60, 30))  # Toutes les 30 minutes

# Durée typique d'un concert (en minutes)
CONCERT_DURATION_MINUTES = 45

def populate_concerts():
    """Peuple la table hfbands_concert"""
    print("Connexion à la base de données...")
    conn = psycopg2.connect(**DB_CONFIG)
    
    try:
        cursor = conn.cursor()
        
        # Vider la table
        print("Vidage de la table hfbands_concert...")
        cursor.execute("TRUNCATE TABLE hfbands_concert RESTART IDENTITY")
        
        # Récupérer les données de référence
        print("Récupération des groupes...")
        cursor.execute("""
            SELECT pk_num_id_band, txt_nameband 
            FROM hfbands_bands 
            WHERE txt_nameband IS NOT NULL
            ORDER BY pk_num_id_band
        """)
        bands = cursor.fetchall()
        print(f"  Trouvés: {len(bands)} groupes")
        
        print("Récupération des scènes...")
        cursor.execute("""
            SELECT pk_num_id_scene 
            FROM hfbands_scene 
            ORDER BY pk_num_id_scene
        """)
        scenes = [row[0] for row in cursor.fetchall()]
        print(f"  Trouvées: {len(scenes)} scènes")
        
        # Générer tous les concerts en mémoire
        print("\nGénération des concerts...")
        concerts_to_insert = []
        concert_id = 1
        
        for band_id, band_name in bands:
            # Générer entre 1 et 8 concerts par groupe
            num_concerts = random.randint(1, 8)
            
            # Pour les groupes populaires, plus de concerts
            if any(x in band_name for x in ['Metallica', 'Rammstein', 'Iron Maiden', 'Slipknot']):
                num_concerts = random.randint(3, 8)
            elif any(x in band_name for x in ['Gojira', 'Lamb Of God', 'Machine Head']):
                num_concerts = random.randint(2, 6)
            
            # Générer des années différentes pour chaque concert
            years_used = set()
            for _ in range(num_concerts):
                available_years = [y for y in YEARS if y not in years_used]
                if not available_years:
                    break
                
                year = random.choice(available_years)
                years_used.add(year)
                
                day = random.choice(CONCERT_DAYS)
                start_minute = random.choice(CONCERT_MINUTES)
                start_hour = start_minute // 60
                start_min = start_minute % 60
                start_time = time(start_hour, start_min)
                
                # Calculer la fin du concert
                start_datetime = datetime.combine(datetime(year, 6, day), start_time)
                end_datetime = start_datetime + timedelta(minutes=CONCERT_DURATION_MINUTES)
                
                # Choisir une scène aléatoire
                scene_id = random.choice(scenes)
                
                concerts_to_insert.append((
                    concert_id, band_id, scene_id,
                    datetime(year, 6, day).date(),
                    start_time, end_datetime.time()
                ))
                concert_id += 1
        
        print(f"  Générés: {len(concerts_to_insert)} concerts")
        
        # Insérer par grands lots (500 à la fois)
        print("\nInsertion dans la base de données...")
        batch_size = 500
        
        # Une seule transaction
        for i in range(0, len(concerts_to_insert), batch_size):
            batch = concerts_to_insert[i:i+batch_size]
            args = ','.join(cursor.mogrify("(%s, %s, %s, %s, %s, %s)", x).decode() for x in batch)
            cursor.execute(f"""
                INSERT INTO hfbands_concert 
                (pk_num_id_concert, fk_num_id_band, fk_num_id_scene, concert_date, concert_begintime, concert_endtime)
                VALUES {args}
            """)
            
            if (i // batch_size) % 10 == 0:
                print(f"  Processés: {i + len(batch)}/{len(concerts_to_insert)} concerts")
        
        # Commit final
        conn.commit()
        print(f"\n✓ Insertés: {len(concerts_to_insert)} concerts")
        
        # Vérification
        cursor.execute("SELECT COUNT(*) FROM hfbands_concert")
        final_count = cursor.fetchone()[0]
        print(f"\nVérification: {final_count} concerts dans la table")
        
        # quelques exemples
        cursor.execute("""
            SELECT c.pk_num_id_concert, b.txt_nameband, s.txt_scene_name, c.concert_date, c.concert_begintime
            FROM hfbands_concert c
            JOIN hfbands_bands b ON c.fk_num_id_band = b.pk_num_id_band
            JOIN hfbands_scene s ON c.fk_num_id_scene = s.pk_num_id_scene
            ORDER BY RANDOM() LIMIT 10
        """)
        examples = cursor.fetchall()
        print("\nExemples de concerts générés:")
        for ex in examples:
            print(f"  {ex[1]} @ {ex[2]} - {ex[3]} {ex[4]}")
        
        cursor.close()
        conn.close()
        
        print("\n✅ Opération terminée avec succès!")
        
    except Exception as e:
        conn.rollback()
        print(f"\n❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    populate_concerts()
