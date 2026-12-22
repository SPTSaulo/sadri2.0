/**
 * Script de migración: Actualizar pins del formato antiguo (con 'name')
 * al nuevo formato (con 'tripId')
 * 
 * IMPORTANTE: Este script es solo necesario si ya tienes pins en la base de datos.
 * Si es una instalación nueva, no necesitas ejecutarlo.
 * 
 * Uso:
 * 1. Asegúrate de tener al menos un viaje creado
 * 2. npx tsx scripts/migrate-pins.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBPxsVFhSXLUgIL6I7KsjMRFmMhQpnJWP0",
  authDomain: "sadri-6e09e.firebaseapp.com",
  projectId: "sadri-6e09e",
  storageBucket: "sadri-6e09e.firebasestorage.app",
  messagingSenderId: "742663916509",
  appId: "1:742663916509:web:e7e3a09c1c43d64cf3cf0b"
};

const COUPLE_ID = 'couple_001';

async function migratePins() {
  console.log('🔄 Iniciando migración de pins...\n');

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  // Obtener todos los pins
  const pinsSnapshot = await getDocs(collection(db, 'map_pins'));
  console.log(`📌 Encontrados ${pinsSnapshot.size} pins en total`);

  if (pinsSnapshot.empty) {
    console.log('✅ No hay pins para migrar');
    return;
  }

  // Obtener todos los viajes
  const tripsSnapshot = await getDocs(collection(db, 'trips'));
  const trips = tripsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  console.log(`✈️  Encontrados ${trips.length} viajes`);

  if (trips.length === 0) {
    console.log('⚠️  No hay viajes disponibles. Crea al menos un viaje primero.');
    return;
  }

  // Mostrar viajes disponibles
  console.log('\nViajes disponibles:');
  trips.forEach((trip: any, index) => {
    console.log(`  ${index + 1}. ${trip.emoji} ${trip.name} (${trip.id})`);
  });

  let migratedCount = 0;
  let deletedCount = 0;

  for (const pinDoc of pinsSnapshot.docs) {
    const pin = pinDoc.data();
    
    // Si ya tiene tripId, skip
    if (pin.tripId) {
      console.log(`⏭️  Pin ${pinDoc.id} ya tiene tripId, omitiendo`);
      continue;
    }

    // Si tiene el campo 'name' del formato antiguo
    if (pin.name) {
      // Estrategia: asignar al primer viaje disponible
      // En producción, podrías hacer un match más inteligente por nombre
      const defaultTrip = trips[0] as any;
      
      console.log(`🔧 Migrando pin "${pin.name}" → viaje "${defaultTrip.name}"`);
      
      const pinRef = doc(db, 'map_pins', pinDoc.id);
      await updateDoc(pinRef, {
        tripId: defaultTrip.id,
        // Eliminar el campo 'name' antiguo
        name: null
      });
      
      migratedCount++;
    } else {
      // Pin sin 'name' ni 'tripId' - probablemente corrupto, eliminar
      console.log(`🗑️  Eliminando pin corrupto ${pinDoc.id}`);
      await deleteDoc(doc(db, 'map_pins', pinDoc.id));
      deletedCount++;
    }
  }

  console.log(`\n✅ Migración completada:`);
  console.log(`   - ${migratedCount} pins migrados`);
  console.log(`   - ${deletedCount} pins eliminados`);
}

migratePins().catch(console.error);
