import { officialRaceSchema } from './results';

export const ny2024House12 = officialRaceSchema.parse({
	mode: 'official-results',
	election: '2024 General Election',
	race: {
		office: 'U.S. House',
		jurisdiction: 'New York',
		district: '12'
	},
	candidates: [
		{
			id: 'jerrold-l-nadler',
			name: 'Jerrold L. Nadler',
			votes: 260165,
			partyLines: [
				{ party: 'Democratic', votes: 243111 },
				{ party: 'Working Families', votes: 17054 }
			]
		},
		{
			id: 'michael-k-zumbluskas',
			name: 'Michael K. Zumbluskas',
			votes: 62989,
			partyLines: [{ party: 'Republican', votes: 62989 }]
		}
	],
	otherVotes: {
		scattering: 866,
		blank: 17949,
		void: 0
	},
	totalVotes: 341969,
	source: {
		label: 'New York State Board of Elections results database; Civera CSV export',
		contestUrl: 'https://results.elections.ny.gov/contest/5610',
		csvUrl:
			'https://ny.elstats.civera.com/api/download_contest/5610_table.csv?split_party=true&division_type=grand_total'
	}
});
