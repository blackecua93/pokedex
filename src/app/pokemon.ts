import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

export interface PokemonItem {
  name: string;
  url: string;
}

export interface PokemonListResponse {
  results: PokemonItem[];
}

export interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  abilities: { ability: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  cries: { latest: string; legacy: string | null };
}

@Injectable({ providedIn: 'root' })
export class PokemonService {
  private http = inject(HttpClient);
  private baseUrl = 'https://pokeapi.co/api/v2';

  getList(limit = 20, offset = 0) {
    return this.http.get<PokemonListResponse>(
      `${this.baseUrl}/pokemon?limit=${limit}&offset=${offset}`
    );
  }

  getByType(type: string) {
    return this.http
      .get<{ pokemon: { pokemon: PokemonItem }[] }>(`${this.baseUrl}/type/${type}`)
      .pipe(
        map((res) => ({
          results: res.pokemon
            .map((p) => p.pokemon)
            .filter((p) => Number(p.url.split('/').filter(Boolean).pop()) < 10000),
        }))
      );
  }

  getDetail(nameOrId: string) {
    return this.http.get<PokemonDetail>(`${this.baseUrl}/pokemon/${nameOrId}`);
  }
}