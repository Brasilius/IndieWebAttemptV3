<script lang="ts">
	import { onMount } from 'svelte';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import SteamShelf from '$lib/components/SteamShelf.svelte';
	import XurSprite from '$lib/components/XurSprite.svelte';
	import { WidgetSlot } from '$lib/widgets';
	import {
		MAX_GUESSES,
		STORAGE_KEY,
		chooseWeapon,
		keyboardClues,
		lengths,
		outcome,
		recordResult,
		restoreSave,
		scoreGuess,
		weaponPool,
		weapons,
		type Clue,
		type Round,
		type Save,
		type Stats
	} from '$lib/games/destiny-wordle';

	interface GameOpinion {
		title: string;
		status: string;
		badgeClass: string;
		platform: string;
	}

	const featuredGames: GameOpinion[] = [
		{ title: 'THE FINALS', status: 'OPINION', badgeClass: 's1', platform: 'Steam / PC' },
		{ title: 'Easy Delivery Co.', status: 'PLAYING', badgeClass: 's2', platform: 'Steam Deck / PC' },
		{ title: 'Megabonk', status: 'NOTES', badgeClass: 's3', platform: 'Steam / PC' }
	];

	let ready = $state(false);
	let length = $state(0);
	let nextLength = $state(0);
	let round = $state<Round>({ answer: '', guesses: [], draft: '' });
	let stats = $state<Stats>({ played: 0, won: 0, streak: 0, best: 0 });
	let message = $state('');
	let storageNotice = $state('');
	let paused = $state(false);
	let gamePanel: HTMLElement | undefined;

	const keyboard = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
	const symbols: Record<Clue, string> = { correct: '✓', present: '•', absent: '×' };
	const descriptions: Record<Clue, string> = {
		correct: 'right spot',
		present: 'different spot',
		absent: 'not in weapon'
	};
	let gameOutcome = $derived(outcome(round));
	let keys = $derived(keyboardClues(round));
	let answerName = $derived(weapons.find(({ word }) => word === round.answer)?.name ?? '');
	let boardRows = $derived(
		Array.from({ length: MAX_GUESSES }, (_, rowIndex) => {
			const guess = round.guesses[rowIndex];
			const active = rowIndex === round.guesses.length && gameOutcome === 'playing';
			const word = guess ?? (active ? round.draft : '');
			const clues = guess ? scoreGuess(guess, round.answer) : [];
			return { rowIndex, guess, active, word, clues };
		})
	);
	let xurMessage = $derived(
		gameOutcome === 'won'
			? 'A fine discovery, Guardian.'
			: gameOutcome === 'lost'
				? 'Another mystery awaits you.'
				: round.guesses.length >= 4
					? 'Look closely at what you already know.'
					: 'A weapon is hidden here. Can you name it?'
	);

	onMount(() => {
		try {
			const saved = restoreSave(localStorage.getItem(STORAGE_KEY));
			if (saved) {
				length = nextLength = saved.length;
				round = saved.round;
				stats = saved.stats;
			} else {
				round = { answer: chooseWeapon(), guesses: [], draft: '' };
			}
		} catch {
			round = { answer: chooseWeapon(), guesses: [], draft: '' };
			storageNotice = 'Browser saving is unavailable. You can still play this visit.';
		}
		ready = true;
		save();
	});

	function save() {
		if (!ready) return;
		try {
			const value: Save = { version: 1, length, round, stats };
			localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
		} catch {
			storageNotice = 'Browser saving is unavailable. You can still play this visit.';
		}
	}

	function newRound() {
		if (gameOutcome === 'playing' && round.guesses.length) stats = recordResult(stats, false);
		length = nextLength;
		round = { answer: chooseWeapon(length, round.answer), guesses: [], draft: '' };
		message = 'New weapon ready. Good luck, Guardian.';
		save();
		gamePanel?.focus({ preventScroll: true });
	}

	function press(key: string) {
		if (!ready || gameOutcome !== 'playing') return;
		if (key === 'ENTER') {
			if (round.draft.length !== round.answer.length) {
				message = `Enter ${round.answer.length} letters before guessing.`;
				return;
			}
			if (round.guesses.includes(round.draft)) {
				message = 'You already tried that guess.';
				return;
			}
			const guess = round.draft;
			round = { ...round, guesses: [...round.guesses, guess], draft: '' };
			const result = outcome(round);
			if (result !== 'playing') stats = recordResult(stats, result === 'won');
			message =
				result === 'won'
					? `You found ${answerName} in ${round.guesses.length} ${round.guesses.length === 1 ? 'guess' : 'guesses'}!`
					: result === 'lost'
						? `The weapon was ${answerName}. Try another round!`
						: `${guess}: ${scoreGuess(guess, round.answer)
								.map((clue, index) => `${guess[index]} ${descriptions[clue]}`)
								.join(', ')}.`;
		} else if (key === 'BACKSPACE') {
			round.draft = round.draft.slice(0, -1);
			message = '';
		} else if (/^[A-Z]$/.test(key) && round.draft.length < round.answer.length) {
			round.draft += key;
			message = '';
		}
		save();
	}

	function handleKey(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || !ready) return;
		if (document.querySelector('[role="dialog"]')) return;
		const target = event.target;
		if (target instanceof HTMLElement) {
			if (target.closest('input, textarea, select, a, [contenteditable="true"]')) return;
			if (target.closest('button') && !target.closest('.keyboard')) return;
			if (target.closest('button') && (event.key === 'Enter' || event.key === ' ')) return;
		}
		const key = event.key.toUpperCase();
		if (/^[A-Z]$/.test(key) || key === 'ENTER' || key === 'BACKSPACE') {
			event.preventDefault();
			press(key);
		}
	}
</script>

<svelte:window onkeydown={handleKey} />

<svelte:head>
	<title>Games | Leo</title>
	<meta name="description" content="Games I am playing, opinion pieces, and legacy D2 Wordle." />
	<meta property="og:title" content="Games | Leo" />
	<meta property="og:url" content="https://nielslarsen.dev/games" />
</svelte:head>

<div class="portal-wrap games-page">
	<!-- Top Hub Grid: Steam Shelf + Playing & Opinion Pieces -->
	<div class="games-hub-grid">
		<section class="card framed-primary">
			<div class="card-head accent-1">
				<span class="card-head-title">
					<PixelIcon name="gamepad" size={13} />
					<span>RECENTLY PLAYED ROTATION</span>
				</span>
				<span>STEAM</span>
			</div>
			<div class="card-body">
				<SteamShelf />
				<p class="replace-me" style="margin-top:8px;font-size:12px;">Cool games i'm playing</p>
			</div>
		</section>

		<section class="card">
			<div class="card-head accent-2">
				<span class="card-head-title">
					<PixelIcon name="book" size={13} />
					<span>PLAYING &amp; OPINIONS</span>
				</span>
				<span>03 ENTRIES</span>
			</div>
			<div class="card-body">
				<div class="opinions-grid">
					{#each featuredGames as item}
						<article class="opinion-card">
							<div class="op-top">
								<span class={`sticker ${item.badgeClass}`}>{item.status}</span>
								<span class="op-plat">{item.platform}</span>
							</div>
							<h2>{item.title}</h2>
							<p class="replace-me" style="font-size:12px;">game of the month</p>
						</article>
					{/each}
				</div>
			</div>
		</section>
	</div>

	<!-- Downscoped Legacy Mini-Game: D2 Wordle -->
	<section class="card framed-secondary legacy-section" id="d2-wordle">
		<div class="card-head accent-2">
			<span class="card-head-title">
				<PixelIcon name="zap" size={13} />
				<span>LEGACY MINI-GAME // D2 WORDLE</span>
			</span>
			<span>SIDE QUEST 001</span>
		</div>

		<div class="card-body">
			<div class="encounter">
				<aside class="merchant" aria-label="Xur, your game companion">
					<div class="merchant-label">AGENT OF THE NINE</div>
					<div class="sprite-scene"><XurSprite {paused} /></div>
					<h3>Xûr</h3>
					<p class="merchant-title">the mysterious merchant</p>
					<p class="speech">{xurMessage}</p>
					<button
						type="button"
						class="action-btn motion-toggle"
						onclick={() => (paused = !paused)}
						aria-pressed={paused}
					>
						{paused ? 'Resume' : 'Pause'} animation
					</button>
				</aside>

				<div class="game" aria-label="Weapon guessing game" tabindex="-1" bind:this={gamePanel}>
					<div class="round-controls">
						<label for="weapon-length">
							Next weapon
							<select id="weapon-length" bind:value={nextLength} disabled={!ready}>
								<option value={0}>Any length</option>
								{#each lengths as size}
									<option value={size}>{size} letters</option>
								{/each}
							</select>
						</label>
						<button type="button" class="action-btn primary" onclick={newRound} disabled={!ready}>
							{gameOutcome === 'playing' && round.guesses.length ? 'Give up & new weapon' : 'New weapon'}
						</button>
					</div>

					<p class="round-info">
						{ready
							? `${round.answer.length} letters | ${round.guesses.length} / ${MAX_GUESSES} guesses`
							: 'Opening the arsenal...'}
					</p>

					{#if ready}
						<div
							class="board"
							style={`--letters: ${round.answer.length}`}
							aria-label={`${round.answer.length}-letter weapon, six guess rows`}
						>
							{#each boardRows as row}
								<div
									class="board-row"
									role="group"
									aria-label={`Guess ${row.rowIndex + 1}${row.active ? ', current' : ''}`}
								>
									{#each Array(round.answer.length) as _, index}
										<div
											class={[
												'tile',
												row.clues[index],
												!row.guess && !!row.word[index] && 'filled',
												row.active && 'current'
											]}
											aria-label={row.word[index]
												? `${row.word[index]}${row.clues[index] ? `, ${descriptions[row.clues[index]]}` : ''}`
												: 'empty'}
										>
											<span aria-hidden="true">{row.word[index] ?? ''}</span>
											{#if row.clues[index]}<small aria-hidden="true">{symbols[row.clues[index]]}</small>{/if}
										</div>
									{/each}
								</div>
							{/each}
						</div>
					{/if}

					<div class="status" aria-live="polite" aria-atomic="true">
						{#if gameOutcome === 'won'}
							<p class="result">LOOT FOUND: {answerName}</p>
						{:else if gameOutcome === 'lost'}
							<p class="result">THE WEAPON WAS: {answerName}</p>
						{/if}
						<p>
							{message ||
								(gameOutcome === 'playing'
									? 'Type or tap the letters below.'
									: 'Choose a new weapon to play again.')}
						</p>
					</div>

					<div class="keyboard" aria-label="On-screen keyboard">
						{#each keyboard as row, index}
							<div class="key-row">
								{#if index === 2}
									<button
										type="button"
										class="wide-key"
										onclick={() => press('ENTER')}
										disabled={!ready || gameOutcome !== 'playing'}
										aria-label="Submit guess"
									>
										ENTER
									</button>
								{/if}
								{#each [...row] as key}
									<button
										type="button"
										class={keys[key] ?? ''}
										onclick={() => press(key)}
										disabled={!ready || gameOutcome !== 'playing'}
										aria-label={`${key}${keys[key] ? `, ${descriptions[keys[key]]}` : ''}`}
									>
										{key}
									</button>
								{/each}
								{#if index === 2}
									<button
										type="button"
										class="wide-key"
										onclick={() => press('BACKSPACE')}
										disabled={!ready || gameOutcome !== 'playing'}
										aria-label="Delete last letter"
									>
										DEL
									</button>
								{/if}
							</div>
						{/each}
					</div>

					<div class="legend" aria-label="Letter clue meanings">
						<span><i class="correct">✓</i> right spot</span>
						<span><i class="present">•</i> wrong spot</span>
						<span><i class="absent">×</i> absent</span>
					</div>

					<dl class="stats" aria-label="Your game statistics">
						<div><dt>played</dt><dd>{stats.played}</dd></div>
						<div><dt>won</dt><dd>{stats.won}</dd></div>
						<div><dt>streak</dt><dd>{stats.streak}</dd></div>
						<div><dt>best</dt><dd>{stats.best}</dd></div>
					</dl>
				</div>
			</div>

			<details class="how-to">
				<summary>How to play &amp; weapon list</summary>
				<p>
					Find a Destiny 2 weapon in six tries. Every answer has at most eight letters. Leave out
					spaces and punctuation, and type JOTUNN for Jötunn.
				</p>
				<p>These {weaponPool(nextLength).length} weapons are in the selected pool:</p>
				<p class="weapon-list">{weaponPool(nextLength).map(({ name }) => name).join(' | ')}</p>
			</details>

			<p class="local-note">
				{storageNotice || 'Ya stats stay in this browser. Unofficial fan minigame.'}
			</p>
		</div>
	</section>

	<WidgetSlot page="games" slot="bottom" />
</div>

<style>
	.games-page {
		display: grid;
		gap: 10px;
	}

	.games-hub-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
		gap: 10px;
		align-items: start;
	}

	.opinions-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}

	.opinion-card {
		background: var(--panel-2);
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-frame);
		padding: 10px;
		display: grid;
		gap: 6px;
		align-content: start;
	}

	.op-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 4px;
		flex-wrap: wrap;
	}
	.op-plat {
		font-size: 10px;
		color: var(--ink-muted);
	}
	.opinion-card h2 {
		font-family: var(--font-body-active);
		font-size: 15px;
		font-weight: 800;
	}

	.encounter {
		display: grid;
		grid-template-columns: 230px minmax(0, 1fr);
		gap: 18px;
		align-items: center;
	}

	.merchant {
		text-align: center;
		background: var(--panel-2);
		padding: 12px;
		border-radius: var(--radius-frame);
	}
	.merchant-label {
		font-size: 10px;
		color: var(--accent-2);
		font-weight: 700;
	}
	.sprite-scene {
		display: flex;
		justify-content: center;
		margin: 10px auto 6px;
	}
	.merchant h3 {
		font-size: 16px;
	}
	.merchant-title {
		font-size: 10px;
		color: var(--ink-muted);
		margin-bottom: 10px;
	}
	.speech {
		border: 1px solid var(--hairline);
		padding: 8px;
		background: var(--panel);
		border-radius: var(--radius-chip);
		font-size: 11px;
		min-height: 64px;
		margin-bottom: 10px;
	}
	.motion-toggle {
		width: 100%;
		justify-content: center;
	}

	.game {
		min-width: 0;
	}
	.round-controls {
		display: flex;
		justify-content: space-between;
		gap: 10px;
		align-items: end;
		flex-wrap: wrap;
	}
	label {
		font-size: 11px;
		color: var(--ink-muted);
	}
	select {
		display: block;
		background: var(--panel-2);
		color: var(--ink);
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-chip);
		padding: 6px 8px;
		font-size: 12px;
		min-height: 38px;
		margin-top: 4px;
	}

	.round-info {
		text-align: center;
		color: var(--ink-muted);
		font-size: 11px;
		margin: 12px 0 8px;
	}

	.board {
		max-width: calc(var(--letters) * 52px);
		margin-inline: auto;
		display: grid;
		gap: 5px;
	}
	.board-row {
		display: grid;
		grid-template-columns: repeat(var(--letters), minmax(0, 1fr));
		gap: 5px;
	}
	.tile {
		position: relative;
		aspect-ratio: 1;
		border: 2px solid var(--hairline);
		border-radius: var(--radius-chip);
		display: grid;
		place-items: center;
		font-size: clamp(1rem, 2.4vw, 1.35rem);
		font-weight: 700;
		background: var(--panel-2);
	}
	.tile.current {
		border-color: var(--ink-faint);
	}
	.tile.filled {
		border-color: var(--accent-2);
	}
	.tile small {
		position: absolute;
		right: 2px;
		bottom: 1px;
		font-size: 9px;
	}
	.tile.correct,
	.tile.present,
	.tile.absent {
		border-color: transparent;
	}
	.correct {
		background: var(--accent-2);
		color: var(--on-accent-2);
	}
	.present {
		background: var(--accent-4);
		color: #171614;
	}
	.absent {
		background: var(--panel-hover);
		color: var(--ink-muted);
	}

	.status {
		min-height: 54px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-align: center;
		font-size: 11px;
		color: var(--ink-muted);
		padding: 8px 0;
	}
	.result {
		color: var(--accent-1);
		font-size: 13px;
		font-weight: 700;
		margin-bottom: 3px;
	}

	.keyboard {
		display: grid;
		gap: 5px;
		max-width: 560px;
		margin-inline: auto;
	}
	.key-row {
		display: flex;
		justify-content: center;
		gap: 4px;
	}
	.key-row:nth-child(2) {
		padding-inline: 4%;
	}
	.key-row button {
		flex: 1;
		min-width: 0;
		min-height: 42px;
		background: var(--panel-2);
		border: 1px solid var(--hairline);
		border-radius: var(--radius-chip);
		font-size: 12px;
		font-weight: 700;
	}
	.key-row button:hover:not(:disabled) {
		border-color: var(--frame-accent);
	}
	.key-row .wide-key {
		flex: 1.65;
		font-size: 10px;
	}
	.key-row button.correct {
		background: var(--accent-2);
		color: var(--on-accent-2);
	}
	.key-row button.present {
		background: var(--accent-4);
		color: #171614;
	}
	.key-row button.absent {
		background: var(--panel-hover);
		color: var(--ink-faint);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10px;
		margin-top: 10px;
		font-size: 10px;
		color: var(--ink-muted);
	}
	.legend span {
		display: inline-flex;
		align-items: center;
		gap: 4px;
	}
	.legend i {
		display: inline-grid;
		place-items: center;
		width: 16px;
		height: 16px;
		font-style: normal;
		border-radius: 2px;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 6px;
		border-top: 1px solid var(--hairline);
		padding-top: 10px;
		margin-top: 12px;
		text-align: center;
	}
	dt {
		font-size: 10px;
		color: var(--ink-muted);
		text-transform: uppercase;
	}
	dd {
		font-size: 18px;
		font-weight: 700;
		color: var(--accent-1);
	}

	.how-to {
		margin-top: 14px;
		border: 1px solid var(--hairline);
		border-radius: var(--radius-chip);
		padding: 10px;
		font-size: 12px;
		background: var(--panel-2);
	}
	summary {
		cursor: pointer;
		color: var(--accent-1);
		font-weight: 700;
	}
	.how-to p {
		margin-top: 8px;
		color: var(--ink-muted);
	}
	.weapon-list {
		color: var(--ink) !important;
	}
	.local-note {
		margin-top: 10px;
		font-size: 11px;
		color: var(--ink-muted);
	}

	@media (max-width: 960px) {
		.games-hub-grid,
		.opinions-grid {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 760px) {
		.encounter {
			grid-template-columns: 1fr;
		}
		.game {
			grid-row: 1;
		}
		.merchant {
			grid-row: 2;
		}
	}
</style>
