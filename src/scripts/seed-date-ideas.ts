import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBCaLb2d5t1A46EwgjdWPP1hnmE6kFEUKk",
  authDomain: "sadri-app-50a39.firebaseapp.com",
  projectId: "sadri-app-50a39",
  storageBucket: "sadri-app-50a39.firebasestorage.app",
  messagingSenderId: "710036754612",
  appId: "1:710036754612:web:3ad5d67b2a4577fd70cba8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const coupleId = 'default-couple';

const dateIdeas = [
  // PLANES - EN CASA
  { title: 'Noche de juegos de mesa', emoji: '🎲', category: 'planes', context: 'en_casa' },
  { title: 'Cocinar juntos', emoji: '👨‍🍳', category: 'planes', context: 'en_casa' },
  { title: 'Maratón de series', emoji: '📺', category: 'planes', context: 'en_casa' },
  { title: 'Spa en casa', emoji: '🛁', category: 'planes', context: 'en_casa' },
  { title: 'Noche de karaoke', emoji: '🎤', category: 'planes', context: 'en_casa' },
  { title: 'Picnic en el salón', emoji: '🧺', category: 'planes', context: 'en_casa' },
  { title: 'Clase de baile online', emoji: '💃', category: 'planes', context: 'en_casa' },
  { title: 'Noche de puzzles', emoji: '🧩', category: 'planes', context: 'en_casa' },
  { title: 'Sesión de fotos casera', emoji: '📸', category: 'planes', context: 'en_casa' },
  { title: 'Yoga en pareja', emoji: '🧘', category: 'planes', context: 'en_casa' },
  
  // PLANES - FUERA
  { title: 'Cena romántica', emoji: '🍝', category: 'planes', context: 'fuera' },
  { title: 'Paseo por el parque', emoji: '🌳', category: 'planes', context: 'fuera' },
  { title: 'Ir al cine', emoji: '🎬', category: 'planes', context: 'fuera' },
  { title: 'Visitar un museo', emoji: '🎨', category: 'planes', context: 'fuera' },
  { title: 'Concierto o música en vivo', emoji: '🎵', category: 'planes', context: 'fuera' },
  { title: 'Escapada de fin de semana', emoji: '🏖️', category: 'planes', context: 'fuera' },
  { title: 'Clase de cocina', emoji: '👩‍🍳', category: 'planes', context: 'fuera' },
  { title: 'Ir a la playa', emoji: '🏖️', category: 'planes', context: 'fuera' },
  { title: 'Visita a viñedos', emoji: '🍷', category: 'planes', context: 'fuera' },
  { title: 'Excursión a la montaña', emoji: '⛰️', category: 'planes', context: 'fuera' },
  
  // PLANES - ECONÓMICO
  { title: 'Picnic en el parque', emoji: '🧺', category: 'planes', context: 'economico' },
  { title: 'Noche de estrellas', emoji: '⭐', category: 'planes', context: 'economico' },
  { title: 'Paseo en bicicleta', emoji: '🚴', category: 'planes', context: 'economico' },
  { title: 'Mercadillo o feria', emoji: '🎪', category: 'planes', context: 'economico' },
  { title: 'Tarde de café', emoji: '☕', category: 'planes', context: 'economico' },
  { title: 'Visita gratuita a exposición', emoji: '🖼️', category: 'planes', context: 'economico' },
  { title: 'Ruta de senderismo', emoji: '🥾', category: 'planes', context: 'economico' },
  { title: 'Tarde en la biblioteca', emoji: '📚', category: 'planes', context: 'economico' },
  { title: 'Sesión de fotos urbana', emoji: '📷', category: 'planes', context: 'economico' },
  { title: 'Helado en el paseo', emoji: '🍦', category: 'planes', context: 'economico' },
  
  // PELÍCULAS - EN CASA
  { title: 'Titanic', emoji: '🚢', category: 'peliculas', context: 'en_casa' },
  { title: 'Notting Hill', emoji: '💙', category: 'peliculas', context: 'en_casa' },
  { title: 'La La Land', emoji: '🎭', category: 'peliculas', context: 'en_casa' },
  { title: 'El diario de Noah', emoji: '📖', category: 'peliculas', context: 'en_casa' },
  { title: 'Antes del amanecer', emoji: '🌅', category: 'peliculas', context: 'en_casa' },
  { title: 'Love Actually', emoji: '❤️', category: 'peliculas', context: 'en_casa' },
  { title: 'Eterno resplandor', emoji: '🧠', category: 'peliculas', context: 'en_casa' },
  { title: 'Up', emoji: '🎈', category: 'peliculas', context: 'en_casa' },
  { title: 'Amélie', emoji: '🇫🇷', category: 'peliculas', context: 'en_casa' },
  { title: 'Her', emoji: '💻', category: 'peliculas', context: 'en_casa' },
  
  // PELÍCULAS - FUERA
  { title: 'Estreno en el cine', emoji: '🍿', category: 'peliculas', context: 'fuera' },
  { title: 'Cine al aire libre', emoji: '🌙', category: 'peliculas', context: 'fuera' },
  { title: 'Festival de cine', emoji: '🎞️', category: 'peliculas', context: 'fuera' },
  { title: 'Cine de autor', emoji: '🎬', category: 'peliculas', context: 'fuera' },
  { title: 'Autocine', emoji: '🚗', category: 'peliculas', context: 'fuera' },
  
  // PELÍCULAS - ECONÓMICO
  { title: 'Día del espectador', emoji: '🎟️', category: 'peliculas', context: 'economico' },
  { title: 'Cine verkami', emoji: '📽️', category: 'peliculas', context: 'economico' },
  { title: 'Proyección en biblioteca', emoji: '📚', category: 'peliculas', context: 'economico' },
  { title: 'Ciclo de clásicos', emoji: '🎭', category: 'peliculas', context: 'economico' },
  
  // LIBROS - EN CASA
  { title: 'Orgullo y prejuicio', emoji: '👗', category: 'libros', context: 'en_casa' },
  { title: 'Los puentes de Madison', emoji: '🌉', category: 'libros', context: 'en_casa' },
  { title: 'Cien años de soledad', emoji: '📚', category: 'libros', context: 'en_casa' },
  { title: 'El amor en tiempos del cólera', emoji: '💌', category: 'libros', context: 'en_casa' },
  { title: 'Norwegian Wood', emoji: '🎸', category: 'libros', context: 'en_casa' },
  { title: 'Un paseo para recordar', emoji: '⭐', category: 'libros', context: 'en_casa' },
  { title: 'Call Me By Your Name', emoji: '🍑', category: 'libros', context: 'en_casa' },
  { title: 'Normal People', emoji: '💫', category: 'libros', context: 'en_casa' },
  { title: 'La elegancia del erizo', emoji: '🦔', category: 'libros', context: 'en_casa' },
  { title: 'El principito', emoji: '👑', category: 'libros', context: 'en_casa' },
  
  // LIBROS - FUERA
  { title: 'Club de lectura', emoji: '📖', category: 'libros', context: 'fuera' },
  { title: 'Tarde en librería', emoji: '📚', category: 'libros', context: 'fuera' },
  { title: 'Feria del libro', emoji: '📕', category: 'libros', context: 'fuera' },
  { title: 'Presentación literaria', emoji: '✍️', category: 'libros', context: 'fuera' },
  { title: 'Biblioteca con café', emoji: '☕', category: 'libros', context: 'fuera' },
  
  // LIBROS - ECONÓMICO
  { title: 'Intercambio de libros', emoji: '🔄', category: 'libros', context: 'economico' },
  { title: 'Biblioteca pública', emoji: '🏛️', category: 'libros', context: 'economico' },
  { title: 'Libros de segunda mano', emoji: '📗', category: 'libros', context: 'economico' },
  { title: 'Lectura en el parque', emoji: '🌳', category: 'libros', context: 'economico' },
  { title: 'Bookcrossing', emoji: '🎁', category: 'libros', context: 'economico' },
];

async function seedDateIdeas() {
  console.log('🌱 Iniciando seed de ideas de citas...');
  
  try {
    for (const idea of dateIdeas) {
      await addDoc(collection(db, 'date_ideas'), {
        ...idea,
        coupleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log(`✅ Añadida: ${idea.title}`);
    }
    
    console.log(`\n🎉 ¡Seed completado! ${dateIdeas.length} ideas añadidas.`);
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
  }
}

seedDateIdeas();
