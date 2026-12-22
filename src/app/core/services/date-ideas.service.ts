import { Injectable, inject, signal, computed } from '@angular/core';
import { 
  Firestore, 
  collection, 
  collectionData, 
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp
} from '@angular/fire/firestore';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '@environments/environment';

export type DateCategory = 'planes' | 'peliculas' | 'libros';
export type DateContext = 'en_casa' | 'fuera' | 'economico';

export interface DateIdea {
  id?: string;
  title: string;
  description?: string;
  emoji?: string;
  category: DateCategory;
  context?: DateContext;
  coupleId: string;
  createdAt?: any;
  updatedAt?: any;
}

@Injectable({
  providedIn: 'root'
})
export class DateIdeasService {
  private firestore = inject(Firestore);
  private collectionRef = collection(this.firestore, 'date_ideas');

  readonly loading = signal(false);
  readonly selectedCategory = signal<DateCategory>('planes');
  readonly selectedContexts = signal<DateContext[]>([]); // Array de contextos seleccionados

  private ideasQuery = query(
    this.collectionRef,
    where('coupleId', '==', environment.coupleId)
  );

  readonly allIdeas = toSignal(
    collectionData(this.ideasQuery, { idField: 'id' }),
    { initialValue: [] }
  ) as any;

  readonly filteredIdeas = computed(() => {
    let ideas: DateIdea[] = this.allIdeas() as DateIdea[];
    ideas = ideas.filter((idea: DateIdea) => idea.category === this.selectedCategory());
    
    const contexts = this.selectedContexts();
    // Si no hay contextos seleccionados, mostrar todos
    if (contexts.length > 0) {
      ideas = ideas.filter((idea: DateIdea) => idea.context && contexts.includes(idea.context));
    }
    
    return ideas;
  });

  async addIdea(idea: Omit<DateIdea, 'id' | 'coupleId' | 'createdAt' | 'updatedAt'>): Promise<void> {
    this.loading.set(true);
    try {
      await addDoc(this.collectionRef, {
        ...idea,
        coupleId: environment.coupleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } finally {
      this.loading.set(false);
    }
  }

  async updateIdea(ideaId: string, updates: Partial<DateIdea>): Promise<void> {
    const ideaRef = doc(this.firestore, 'date_ideas', ideaId);
    await updateDoc(ideaRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  }

  async deleteIdea(ideaId: string): Promise<void> {
    const ideaRef = doc(this.firestore, 'date_ideas', ideaId);
    await deleteDoc(ideaRef);
  }

  filterByCategory(category: DateCategory): void {
    this.selectedCategory.set(category);
  }

  toggleContext(context: DateContext): void {
    const contexts = this.selectedContexts();
    if (contexts.includes(context)) {
      // Si ya está seleccionado, quitarlo
      this.selectedContexts.set(contexts.filter(c => c !== context));
    } else {
      // Si no está, añadirlo
      this.selectedContexts.set([...contexts, context]);
    }
  }

  isContextSelected(context: DateContext): boolean {
    return this.selectedContexts().includes(context);
  }

  getRandomIdea(): DateIdea | null {
    const ideas: DateIdea[] = this.filteredIdeas();
    if (ideas.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * ideas.length);
    return ideas[randomIndex];
  }
}
