import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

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

  getDetail(name: string) {
    return this.http.get<PokemonDetail>(`${this.baseUrl}/pokemon/${name}`);
  }
}