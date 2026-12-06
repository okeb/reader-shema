import type { IQuery, IQueryResult } from '@/src/domain/use-cases/base.query.interface';
import type { TextRevisionBook, TextRevisionJournal } from '@/src/domain/entities';

/** Journal des révisions d'une version (spec 40). */
export interface GetTextRevisionsQuery extends IQuery {
  readonly queryType: 'GetTextRevisions';
  readonly version: string;
}

export interface GetTextRevisionsResult extends IQueryResult<TextRevisionJournal> {}

/** Versets révisés d'un livre dans un lot (spec 40). */
export interface GetTextRevisionBookQuery extends IQuery {
  readonly queryType: 'GetTextRevisionBook';
  readonly version: string;
  readonly date: string;
  readonly osis: string;
}

export interface GetTextRevisionBookResult extends IQueryResult<TextRevisionBook> {}
