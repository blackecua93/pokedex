import { Component, inject, signal, computed, effect, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PokemonService, PokemonItem, PokemonDetail } from '../pokemon';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-pokemon-list',
  imports: [],
  templateUrl: './pokemon-list.html',
  styleUrl: './pokemon-list.css',
})
export class PokemonList {
  private service = inject(PokemonService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  pokemons = signal<PokemonItem[]>([]);
  search = signal('');
  loading = signal(true);
  error = signal('');
  selected = signal<PokemonDetail | null>(null);

  dark = signal<boolean>(this.read('dark', false));
  favorites = signal<string[]>(this.read('favorites', []));
  onlyFavs = signal(false);
  page = signal(0);
  pageSize = 20;

  selectedType = signal('all');
  private audio: HTMLAudioElement | null = null;
  compareMode = signal(false);
compareNames = signal<string[]>([]);
compareResult = signal<{ a: PokemonDetail; b: PokemonDetail } | null>(null);
  typeList = [
    'all', 'fire', 'water', 'grass', 'electric', 'psychic',
    'ice', 'dragon', 'ghost', 'bug', 'normal', 'poison', 'ground', 'rock',
  ];
  typeColors: Record<string, string> = {
    all: '#3b82f6', fire: '#f97316', water: '#3b82f6', grass: '#22c55e',
    electric: '#eab308', psychic: '#ec4899', ice: '#06b6d4', dragon: '#7c3aed',
    ghost: '#6d28d9', bug: '#84cc16', normal: '#9ca3af', poison: '#a855f7',
    ground: '#b45309', rock: '#78716c', flying: '#60a5fa', fighting: '#dc2626',
    steel: '#64748b', fairy: '#f472b6', dark: '#374151',
  };

  filtered = computed(() =>
    this.pokemons().filter(
      (p) =>
        p.name.includes(this.search().toLowerCase()) &&
        (!this.onlyFavs() || this.favorites().includes(p.name))
    )
  );

  constructor() {
    this.load();

   effect(() => {
    if (!this.isBrowser) return;
    localStorage.setItem('favorites', JSON.stringify(this.favorites()));
    localStorage.setItem('dark', JSON.stringify(this.dark()));
  });
  }

private read<T>(key: string, fallback: T): T {
  if (!this.isBrowser) return fallback;
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

  load() {
    this.loading.set(true);
    this.error.set('');

    const request =
      this.selectedType() === 'all'
        ? this.service.getList(this.pageSize, this.page() * this.pageSize)
        : this.service.getByType(this.selectedType());

    request.subscribe({
      next: (res) => {
        this.pokemons.set(res.results);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar la lista de Pokémon.');
        this.loading.set(false);
      },
    });
  }

  

  setType(type: string) {
    this.selectedType.set(type);
    this.page.set(0);
    this.load();
  }

  typeColor(type: string): string {
    return this.typeColors[type] ?? '#999999';
  }

  next() {
    this.page.update((p) => p + 1);
    this.load();
  }

  prev() {
    if (this.page() > 0) {
      this.page.update((p) => p - 1);
      this.load();
    }
  }

  random() {
    const id = Math.floor(Math.random() * 1025) + 1;
    this.select(String(id));
  }

  barWidth(value: number): number {
    return Math.min(100, (value / 150) * 100);
  }

  toggleDark() {
    this.dark.update((d) => !d);
  }

  toggleOnlyFavs() {
    this.onlyFavs.update((v) => !v);
  }

  toggleFav(name: string, event: Event) {
    event.stopPropagation();
    this.favorites.update((f) =>
      f.includes(name) ? f.filter((x) => x !== name) : [...f, name]
    );
  }

  isFav(name: string): boolean {
    return this.favorites().includes(name);
  }

  getId(url: string): string {
    return url.split('/').filter(Boolean).pop() ?? '';
  }

  getImage(id: string | number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }

  onSearch(event: Event) {
    this.search.set((event.target as HTMLInputElement).value);
  }

  select(nameOrId: string) {
  this.service.getDetail(nameOrId).subscribe((detail) => {
    this.selected.set(detail);
    this.playCry(detail);
  });
}

  close() {
    this.selected.set(null);
  }
  toggleCompare() {
  this.compareMode.update((v) => !v);
  this.compareNames.set([]);
  this.compareResult.set(null);
}

onCardClick(name: string) {
  if (!this.compareMode()) {
    this.select(name);
    return;
  }

  const current = this.compareNames();
  if (current.includes(name)) {
    this.compareNames.set(current.filter((n) => n !== name));
    return;
  }

  const updated = [...current, name].slice(-2);
  this.compareNames.set(updated);

  if (updated.length === 2) {
    forkJoin([
      this.service.getDetail(updated[0]),
      this.service.getDetail(updated[1]),
    ]).subscribe(([a, b]) => this.compareResult.set({ a, b }));
  }
}

closeCompare() {
  this.compareResult.set(null);
  this.compareNames.set([]);
}

total(pk: PokemonDetail): number {
  return pk.stats.reduce((sum, s) => sum + s.base_stat, 0);
}

winnerText(a: PokemonDetail, b: PokemonDetail): string {
  const ta = this.total(a);
  const tb = this.total(b);
  if (ta === tb) return '¡Empate!';
  return `🏆 Gana ${ta > tb ? a.name : b.name}`;
}
playCry(pk: PokemonDetail) {
  if (!this.isBrowser || !pk.cries?.latest) return;

  this.audio?.pause();
  this.audio = new Audio(pk.cries.latest);
  this.audio.volume = 0.5;
  this.audio.play().catch(() => {});
}
}