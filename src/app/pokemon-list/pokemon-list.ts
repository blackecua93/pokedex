import { Component, inject, signal, computed } from '@angular/core';
import { PokemonService, PokemonItem, PokemonDetail } from '../pokemon';

@Component({
  selector: 'app-pokemon-list',
  imports: [],
  templateUrl: './pokemon-list.html',
  styleUrl: './pokemon-list.css',
})
export class PokemonList {
  private service = inject(PokemonService);

  pokemons = signal<PokemonItem[]>([]);
  search = signal('');
  loading = signal(true);
  error = signal('');
  selected = signal<PokemonDetail | null>(null);

  dark = signal(false);
  favorites = signal<string[]>([]);
  onlyFavs = signal(false);
  page = signal(0);
  pageSize = 20;

  filtered = computed(() =>
    this.pokemons().filter(
      (p) =>
        p.name.includes(this.search().toLowerCase()) &&
        (!this.onlyFavs() || this.favorites().includes(p.name))
    )
  );

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.service.getList(this.pageSize, this.page() * this.pageSize).subscribe({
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

  select(name: string) {
    this.service.getDetail(name).subscribe((detail) => this.selected.set(detail));
  }

  close() {
    this.selected.set(null);
  }
}