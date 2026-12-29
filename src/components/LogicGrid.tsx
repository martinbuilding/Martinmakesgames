import { Check, Eraser, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import { UI_TEXT } from '../data/i18n';
import type {
  CellMark,
  GridMarks,
  GridTool,
  Language,
  LocalizedPuzzle,
  SubGridKey,
} from '../types/puzzle';
import { getCellMark } from '../utils/puzzleLogic';

interface LogicGridProps {
  puzzle: LocalizedPuzzle;
  grid: GridMarks;
  language: Language;
  tool: GridTool;
  autoCross: boolean;
  soundEnabled: boolean;
  canUndo: boolean;
  onToolChange: (tool: GridTool) => void;
  onToggleAutoCross: () => void;
  onToggleSound: () => void;
  onCellClick: (subGrid: SubGridKey, row: number, col: number, forceMark?: CellMark) => void;
  onUndo: () => void;
  onClear: () => void;
}

interface HoveredCell {
  subGrid: SubGridKey;
  row: number;
  col: number;
}

export function LogicGrid({
  puzzle,
  grid,
  language,
  tool,
  autoCross,
  soundEnabled,
  canUndo,
  onToolChange,
  onToggleAutoCross,
  onToggleSound,
  onCellClick,
  onUndo,
  onClear,
}: LogicGridProps) {
  const t = UI_TEXT[language];
  const [hovered, setHovered] = useState<HoveredCell | null>(null);

  const isRowHighlighted = (subGrid: SubGridKey, r: number) => {
    if (!hovered) return false;
    if (subGrid === 'si' || subGrid === 'ss') {
      return (hovered.subGrid === 'si' || hovered.subGrid === 'ss') && hovered.row === r;
    }
    return hovered.subGrid === 'ti' && hovered.row === r;
  };

  const isColHighlighted = (subGrid: SubGridKey, c: number) => {
    if (!hovered) return false;
    if (subGrid === 'si' || subGrid === 'ti') {
      return (hovered.subGrid === 'si' || hovered.subGrid === 'ti') && hovered.col === c;
    }
    return hovered.subGrid === 'ss' && hovered.col === c;
  };

  const renderCell = (
    subGrid: SubGridKey,
    row: number,
    col: number,
    rowLabel: string,
    colLabel: string
  ) => {
    const mark = getCellMark(grid, subGrid, row, col);
    const activeHover =
      hovered && hovered.subGrid === subGrid && hovered.row === row && hovered.col === col;
    const crossHover =
      !activeHover && (isRowHighlighted(subGrid, row) || isColHighlighted(subGrid, col));

    const bgClass =
      mark === 'yes'
        ? 'bg-[#A7F0BA] text-[#146E36]'
        : mark === 'no'
          ? 'bg-[#FBD0D0] text-[#C93329]'
          : activeHover
            ? 'bg-[#FFF3D1]'
            : crossHover
              ? 'bg-[#FAF5E8]'
              : 'bg-[#FFFFFF] hover:bg-[#FFF5DC]';

    const stateText =
      mark === 'yes' ? t.legendYes : mark === 'no' ? t.legendNo : t.legendEmpty;

    return (
      <button
        key={`${subGrid}-${row}-${col}`}
        type="button"
        onClick={() => onCellClick(subGrid, row, col)}
        onContextMenu={(e) => {
          e.preventDefault();
          onCellClick(subGrid, row, col, mark === 'yes' ? 'empty' : 'yes');
        }}
        onMouseEnter={() => setHovered({ subGrid, row, col })}
        onFocus={() => setHovered({ subGrid, row, col })}
        aria-label={`${rowLabel} × ${colLabel}: ${stateText}`}
        className={`aspect-square w-full flex items-center justify-center border-r border-b border-[#DCD1BC] transition-colors duration-75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC4433] ${
          col === 2 ? 'border-r-2 border-r-[#2F2117]' : ''
        } ${row === 2 ? 'border-b-2 border-b-[#2F2117]' : ''} ${bgClass}`}
      >
        {mark === 'yes' && (
          <Check
            key="yes"
            className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3.2] grid-cell-mark-enter"
            aria-hidden="true"
          />
        )}
        {mark === 'no' && (
          <X
            key="no"
            className="w-[18px] h-[18px] sm:w-5 sm:h-5 stroke-[2.75] grid-cell-mark-enter"
            aria-hidden="true"
          />
        )}
      </button>
    );
  };

  return (
    <section aria-labelledby="grid-heading" className="space-y-3">
      {/* Header row with compact tool toggle & sound */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h2
          id="grid-heading"
          className="font-display text-xl sm:text-2xl font-bold text-[#2F2117] tracking-tight"
        >
          {t.gridHeading}
        </h2>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Grid mark tool"
            className="inline-flex items-center bg-[#FFFFFF] border border-[#2F2117] rounded-lg overflow-hidden text-[11px] font-bold"
          >
            {(
              [
                { id: 'cycle', label: t.toolCycle },
                { id: 'no', label: '×' },
                { id: 'yes', label: '✓' },
              ] as { id: GridTool; label: string }[]
            ).map((opt) => {
              const active = tool === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onToolChange(opt.id)}
                  aria-pressed={active}
                  title={
                    opt.id === 'no' ? t.toolNo : opt.id === 'yes' ? t.toolYes : t.toolCycle
                  }
                  className={`px-2 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? opt.id === 'no'
                        ? 'bg-[#FBD0D0] text-[#C93329]'
                        : opt.id === 'yes'
                          ? 'bg-[#A7F0BA] text-[#146E36]'
                          : 'bg-[#F1D06D] text-[#2F2117]'
                      : 'text-[#6A5646] hover:bg-[#FAF3E3]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? t.soundOff : t.soundOn}
            title={soundEnabled ? t.soundOn : t.soundOff}
            className="w-7 h-7 inline-flex items-center justify-center rounded-lg bg-[#FFFFFF] border border-[#2F2117] text-[#2F2117] hover:bg-[#FAF3E3] cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Exact mobile-first tactile Kitchen Clue grid — ZERO horizontal scroll on ANY phone! */}
      <div
        className="w-full rounded-2xl overflow-hidden clue-card bg-[#FFFFFF]"
        onMouseLeave={() => setHovered(null)}
      >
        {/* Column Layout: [Row labels 25%] + [3 Ingredients 37.5%] + [3 Stations 37.5%] */}
        <div className="grid grid-cols-[minmax(76px,25%)_repeat(6,1fr)]">
          {/* Top-left Suspects corner spanning both header rows */}
          <div className="row-span-2 bg-[#F2EAD7] border-r-2 border-b-2 border-[#2F2117] p-2 flex items-end">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#4E3E30] leading-tight">
              {t.axisSuspects}
            </span>
          </div>

          {/* Golden category banners */}
          <div className="col-span-3 bg-[#F1D06D] border-r-2 border-b border-[#2F2117] py-1.5 px-1 text-center text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#2F2117] leading-none">
            {t.axisIngredients}
          </div>
          <div className="col-span-3 bg-[#F1D06D] border-b border-[#2F2117] py-1.5 px-1 text-center text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#2F2117] leading-none">
            {t.axisStations}
          </div>

          {/* Vertical rotated column labels — every single letter crystal clear on 390px phones! */}
          {puzzle.ingredients.map((ing, c) => (
            <div
              key={`ing-lbl-${ing}`}
              className={`bg-[#F5EEDB] border-b-2 border-[#2F2117] flex items-end justify-center pt-3 pb-2 min-h-[78px] sm:min-h-[90px] transition-colors ${
                c === 2
                  ? 'border-r-2 border-r-[#2F2117]'
                  : 'border-r border-r-[#DDD2BC]'
              } ${isColHighlighted('si', c) ? 'bg-[#EBE0C4]' : ''}`}
            >
              <span className="vertical-label text-[12px] sm:text-[13px] font-bold text-[#2F2117] leading-none whitespace-nowrap">
                {ing}
              </span>
            </div>
          ))}

          {puzzle.stations.map((st, c) => (
            <div
              key={`st-lbl-${st}`}
              className={`bg-[#F5EEDB] border-b-2 border-[#2F2117] flex items-end justify-center pt-3 pb-2 min-h-[78px] sm:min-h-[90px] transition-colors ${
                c === 2 ? '' : 'border-r border-r-[#DDD2BC]'
              } ${isColHighlighted('ss', c) ? 'bg-[#EBE0C4]' : ''}`}
            >
              <span className="vertical-label text-[12px] sm:text-[13px] font-bold text-[#2F2117] leading-none whitespace-nowrap">
                {st}
              </span>
            </div>
          ))}

          {/* Top 3 rows: Suspects × Ingredients | Suspects × Stations */}
          {puzzle.suspects.map((suspect, r) => (
            <div key={`sus-row-${suspect}`} className="contents">
              <div
                className={`px-2 sm:px-3 bg-[#F2EAD7] border-r-2 border-b border-[#2F2117] border-b-[#DDD2BC] flex items-center text-[12px] sm:text-[13px] font-bold text-[#2F2117] leading-tight transition-colors ${
                  r === 2 ? '!border-b-2 !border-b-[#2F2117]' : ''
                } ${isRowHighlighted('si', r) ? 'bg-[#EBE0C4]' : ''}`}
              >
                <span className="break-words">{suspect}</span>
              </div>
              {puzzle.ingredients.map((ing, c) => renderCell('si', r, c, suspect, ing))}
              {puzzle.stations.map((st, c) =>
                renderCell('ss', r, c, suspect, st)
              )}
            </div>
          ))}

          {/* Bottom 3 rows: Stations × Ingredients | cozy Tap-a-square legend */}
          {puzzle.stations.map((st, r) => (
            <div key={`st-row-${st}`} className="contents">
              <div
                className={`px-2 sm:px-3 bg-[#F2EAD7] border-r-2 border-[#2F2117] flex items-center text-[12px] sm:text-[13px] font-bold text-[#2F2117] leading-tight transition-colors ${
                  r === 2 ? '' : 'border-b border-b-[#DDD2BC]'
                } ${isRowHighlighted('ti', r) ? 'bg-[#EBE0C4]' : ''}`}
              >
                <span className="break-words">{st}</span>
              </div>
              {puzzle.ingredients.map((ing, c) => (
                <button
                  key={`ti-${r}-${c}`}
                  type="button"
                  onClick={() => onCellClick('ti', r, c)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    const curr = getCellMark(grid, 'ti', r, c);
                    onCellClick('ti', r, c, curr === 'yes' ? 'empty' : 'yes');
                  }}
                  onMouseEnter={() => setHovered({ subGrid: 'ti', row: r, col: c })}
                  onFocus={() => setHovered({ subGrid: 'ti', row: r, col: c })}
                  aria-label={`${st} × ${ing}: ${
                    getCellMark(grid, 'ti', r, c) === 'yes'
                      ? t.legendYes
                      : getCellMark(grid, 'ti', r, c) === 'no'
                        ? t.legendNo
                        : t.legendEmpty
                  }`}
                  className={`aspect-square w-full flex items-center justify-center border-r border-[#DCD1BC] transition-colors duration-75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC4433] ${
                    c === 2 ? 'border-r-2 border-r-[#2F2117]' : ''
                  } ${r === 2 ? '' : 'border-b border-b-[#DCD1BC]'} ${
                    getCellMark(grid, 'ti', r, c) === 'yes'
                      ? 'bg-[#A7F0BA] text-[#146E36]'
                      : getCellMark(grid, 'ti', r, c) === 'no'
                        ? 'bg-[#FBD0D0] text-[#C93329]'
                        : hovered && hovered.subGrid === 'ti' && hovered.row === r && hovered.col === c
                          ? 'bg-[#FFF3D1]'
                          : isRowHighlighted('ti', r) || isColHighlighted('ti', c)
                            ? 'bg-[#FAF5E8]'
                            : 'bg-[#FFFFFF] hover:bg-[#FFF5DC]'
                  }`}
                >
                  {getCellMark(grid, 'ti', r, c) === 'yes' && (
                    <Check
                      key="yes"
                      className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3.2] grid-cell-mark-enter"
                      aria-hidden="true"
                    />
                  )}
                  {getCellMark(grid, 'ti', r, c) === 'no' && (
                    <X
                      key="no"
                      className="w-[18px] h-[18px] sm:w-5 sm:h-5 stroke-[2.75] grid-cell-mark-enter"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))}

              {/* Cozy lower-right legend box matching user screenshot */}
              {r === 0 && (
                <div className="col-span-3 row-span-3 bg-[#F2EAD7] p-2.5 flex flex-col items-center justify-center text-center gap-1.5">
                  <p className="text-[11px] sm:text-xs font-bold text-[#2F2117]">
                    {t.toolCycle}
                  </p>
                  <div className="space-y-1 text-[11px] text-[#5C4B3B]">
                    <p className="flex items-center justify-center gap-1.5">
                      <span className="font-bold text-[#DC4433]">×</span>
                      <span>{t.legendNo}</span>
                    </p>
                    <p className="flex items-center justify-center gap-1.5">
                      <span className="font-bold text-[#1A7A3E]">✓</span>
                      <span>{t.legendYes}</span>
                    </p>
                  </div>
                  <label className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#5C4B3B] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoCross}
                      onChange={onToggleAutoCross}
                      className="w-3 h-3 accent-[#DC4433] rounded cursor-pointer"
                    />
                    {t.autoCross}
                  </label>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tactile Undo & Clear Grid buttons matching user screenshot */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="h-11 rounded-xl bg-[#FFFEFA] hover:bg-[#FAF3E3] disabled:opacity-45 disabled:pointer-events-none clue-btn inline-flex items-center justify-center gap-2 text-sm font-bold text-[#2F2117] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          {t.undo}
        </button>

        <button
          type="button"
          onClick={onClear}
          className="h-11 rounded-xl bg-[#FFFEFA] hover:bg-[#FBD0D0]/40 clue-btn inline-flex items-center justify-center gap-2 text-sm font-bold text-[#2F2117] cursor-pointer"
        >
          <Eraser className="w-4 h-4" aria-hidden="true" />
          {t.clear}
        </button>
      </div>
    </section>
  );
}
