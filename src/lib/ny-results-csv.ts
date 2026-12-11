import { parse } from 'csv-parse/sync';
import { officialRaceSchema, type OfficialRace } from './results.ts';

export type NewYorkCongressionalRaceMetadata = Pick<OfficialRace, 'election' | 'race' | 'source'>;

type VoteCategory = keyof OfficialRace['otherVotes'];
type CsvCategory = VoteCategory | 'totalVotes';

const categoryByHeader: Record<string, CsvCategory> = {
	scattering: 'scattering',
	blank: 'blank',
	void: 'void',
	'total votes': 'totalVotes'
};

export function importNewYorkCongressionalResultsCsv(
	csv: string,
	metadata: NewYorkCongressionalRaceMetadata
): OfficialRace {
	const records = parse(csv, { bom: true, skip_empty_lines: true, trim: true });
	const [candidateHeaders, partyHeaders, ...dataRows] = records;

	if (!candidateHeaders || !partyHeaders) {
		throw new Error('CSV must contain separate candidate and party header rows.');
	}

	if (
		candidateHeaders.length !== partyHeaders.length ||
		candidateHeaders.length < 7 ||
		candidateHeaders[0] !== '' ||
		candidateHeaders[1] !== '' ||
		partyHeaders[0] !== '' ||
		partyHeaders[1] !== ''
	) {
		throw new Error('CSV must use the expected two-row New York results header format.');
	}

	const candidateColumns: { index: number; name: string; party: string }[] = [];
	const categoryColumns = new Map<CsvCategory, number>();

	for (let index = 2; index < candidateHeaders.length; index += 1) {
		const name = candidateHeaders[index];
		const party = partyHeaders[index];
		const category = categoryByHeader[normalizeHeader(name)];

		if (category) {
			if (party !== '') {
				throw new Error(`The "${name}" category column must not have a party label.`);
			}
			if (categoryColumns.has(category)) {
				throw new Error(`CSV contains more than one "${name}" category column.`);
			}
			categoryColumns.set(category, index);
			continue;
		}

		if (name === '' || party === '') {
			throw new Error(`CSV column ${index + 1} must identify both a candidate and a party.`);
		}
		candidateColumns.push({ index, name, party });
	}

	for (const header of Object.keys(categoryByHeader)) {
		const category = categoryByHeader[header];
		if (!categoryColumns.has(category)) {
			throw new Error(`CSV is missing the required "${header}" category column.`);
		}
	}

	const matchingRows = dataRows.filter(
		(row) =>
			normalizeHeader(row[0]) === 'congressional district' && row[1] === metadata.race.district
	);

	if (matchingRows.length !== 1) {
		throw new Error(
			`CSV must contain exactly one Congressional District ${metadata.race.district} row; found ${matchingRows.length}.`
		);
	}

	const resultRow = matchingRows[0];
	const candidatesByName = new Map<
		string,
		{ id: string; name: string; votes: number; partyLines: { party: string; votes: number }[] }
	>();
	const candidateNamesById = new Map<string, string>();

	for (const column of candidateColumns) {
		const key = normalizeCandidateName(column.name);
		const id = candidateId(column.name);
		const previousName = candidateNamesById.get(id);

		if (id === '') {
			throw new Error(`Candidate name "${column.name}" cannot produce a stable candidate ID.`);
		}
		if (previousName !== undefined && previousName !== key) {
			throw new Error(
				`Candidate names "${previousName}" and "${column.name}" share the ID "${id}".`
			);
		}
		candidateNamesById.set(id, key);

		const votes = parseVote(resultRow[column.index], `Votes for ${column.name} (${column.party})`);
		const candidate = candidatesByName.get(key) ?? {
			id,
			name: column.name,
			votes: 0,
			partyLines: []
		};

		candidate.votes += votes;
		if (!Number.isSafeInteger(candidate.votes)) {
			throw new Error(`Aggregated votes for ${column.name} exceed the safe integer range.`);
		}
		candidate.partyLines.push({ party: column.party, votes });
		candidatesByName.set(key, candidate);
	}

	const readCategoryVotes = (category: CsvCategory, label: string) => {
		const index = categoryColumns.get(category);
		if (index === undefined) {
			throw new Error(`CSV is missing the required "${category}" category column.`);
		}
		return parseVote(resultRow[index], label);
	};
	const otherVotes: OfficialRace['otherVotes'] = {
		scattering: readCategoryVotes('scattering', 'Scattering votes'),
		blank: readCategoryVotes('blank', 'Blank votes'),
		void: readCategoryVotes('void', 'Void votes')
	};
	const totalVotes = readCategoryVotes('totalVotes', 'Total votes');

	return officialRaceSchema.parse({
		mode: 'official-results',
		...metadata,
		candidates: [...candidatesByName.values()],
		otherVotes,
		totalVotes
	});
}

function normalizeHeader(value: string | undefined): string {
	return value?.replace(/\s+/g, ' ').toLocaleLowerCase('en-US') ?? '';
}

function normalizeCandidateName(value: string): string {
	return value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-US');
}

function candidateId(value: string): string {
	return value
		.normalize('NFKD')
		.toLocaleLowerCase('en-US')
		.replace(/\p{M}/gu, '')
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.replace(/^-|-$/g, '');
}

function parseVote(value: string | undefined, label: string): number {
	if (value === undefined || !/^\d+$/.test(value)) {
		throw new Error(`${label} must be a non-negative whole number; received "${value ?? ''}".`);
	}

	const votes = Number(value);
	if (!Number.isSafeInteger(votes)) {
		throw new Error(`${label} exceeds the safe integer range.`);
	}

	return votes;
}
