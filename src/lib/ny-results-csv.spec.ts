import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ny2024House12 } from './ny-2024-house-12';
import {
	importNewYorkCongressionalResultsCsv,
	type NewYorkCongressionalRaceMetadata
} from './ny-results-csv';

const csv = readFileSync(new URL('./fixtures/ny-2024-house-12.csv', import.meta.url), 'utf8');
const metadata = {
	election: ny2024House12.election,
	race: ny2024House12.race,
	source: ny2024House12.source
} satisfies NewYorkCongressionalRaceMetadata;

describe('New York congressional CSV import', () => {
	it('normalizes the two-row party header and matches the official NY-12 snapshot', () => {
		expect(importNewYorkCongressionalResultsCsv(csv, metadata)).toEqual(ny2024House12);
	});

	it('uses the district total instead of an unrelated county row', () => {
		const withCountyRow = `${csv}\nCounty,New York,1,1,1,1,1,1,6`;

		expect(importNewYorkCongressionalResultsCsv(withCountyRow, metadata)).toEqual(ny2024House12);
	});

	it('merges quoted candidate columns by name and preserves each party line', () => {
		const quotedCsv = [
			',,"Smith, Jane","Smith, Jane",Jones,Scattering,Blank,Void,Total Votes',
			',,Democratic,Working Families,Republican,,,,',
			'Congressional District,12,100,20,40,1,2,0,163'
		].join('\n');

		const imported = importNewYorkCongressionalResultsCsv(quotedCsv, metadata);

		expect(imported.candidates[0]).toEqual({
			id: 'smith-jane',
			name: 'Smith, Jane',
			votes: 120,
			partyLines: [
				{ party: 'Democratic', votes: 100 },
				{ party: 'Working Families', votes: 20 }
			]
		});
	});

	it('rejects a missing target district row', () => {
		const withoutDistrictRow = csv.replace('Congressional District,12,', 'County,New York,');

		expect(() => importNewYorkCongressionalResultsCsv(withoutDistrictRow, metadata)).toThrow(
			'CSV must contain exactly one Congressional District 12 row; found 0.'
		);
	});

	it('rejects totals that do not reconcile', () => {
		const invalidCsv = csv.replace('17949,0,341969', '17949,0,341968');

		expect(() => importNewYorkCongressionalResultsCsv(invalidCsv, metadata)).toThrow(
			'Candidate and other vote totals must equal the source total.'
		);
	});

	it('rejects non-numeric vote cells instead of treating them as zero', () => {
		const invalidCsv = csv.replace('243111', 'unreported');

		expect(() => importNewYorkCongressionalResultsCsv(invalidCsv, metadata)).toThrow(
			'Votes for Jerrold L. Nadler (Democratic) must be a non-negative whole number'
		);
	});
});
