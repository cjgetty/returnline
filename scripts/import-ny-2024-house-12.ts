import { readFile } from 'node:fs/promises';
import { importNewYorkCongressionalResultsCsv } from '../src/lib/ny-results-csv.ts';

if (process.argv.length !== 3) {
	throw new Error('Usage: npm.cmd run import:ny-2024-house-12 -- <path-to-csv>');
}

const csv = await readFile(process.argv[2], 'utf8');
const importedRace = importNewYorkCongressionalResultsCsv(csv, {
	election: '2024 General Election',
	race: {
		office: 'U.S. House',
		jurisdiction: 'New York',
		district: '12'
	},
	source: {
		label: 'New York State Board of Elections results database; Civera CSV export',
		contestUrl: 'https://results.elections.ny.gov/contest/5610',
		csvUrl:
			'https://ny.elstats.civera.com/api/download_contest/5610_table.csv?split_party=true&division_type=grand_total'
	}
});

process.stdout.write(`${JSON.stringify(importedRace, null, 2)}\n`);
