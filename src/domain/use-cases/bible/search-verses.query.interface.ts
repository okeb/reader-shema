import type { IQuery, IQueryResult } from '@/src/domain/use-cases/base.query.interface';
import type { WordSearchResult } from '@/src/domain/entities';

/** Recherche par mot dans une version (spec 46), via `GET /search`. */
export interface SearchVersesQuery extends IQuery {
  readonly queryType: 'SearchVerses';
  readonly version: string;
  readonly text: string;
  readonly limit: number;
}

export interface SearchVersesResult extends IQueryResult<WordSearchResult> {}
