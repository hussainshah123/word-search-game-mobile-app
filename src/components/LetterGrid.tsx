import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { colors, wordColors } from '../theme/theme';
import { FoundSelection, Puzzle } from '../logic/types';

export type SelectionResult = 'found' | 'wrong' | 'ignore';

type Props = {
  puzzle: Puzzle;
  cellSize: number;
  found: FoundSelection[];
  hintCell: { row: number; col: number } | null;
  onCellEnter: () => void;
  onPreview: (letters: string) => void;
  onSelectionEnd: (
    row: number,
    col: number,
    dr: number,
    dc: number,
    len: number,
  ) => SelectionResult;
};

// dc/dr for the 8 snap octants, starting at 0 = east, going clockwise.
const OCT_DC = [1, 1, 0, -1, -1, -1, 0, 1];
const OCT_DR = [0, 1, 1, 1, 0, -1, -1, -1];

function capsuleFrame(
  row: number,
  col: number,
  dr: number,
  dc: number,
  len: number,
  cell: number,
) {
  const thickness = cell * 0.74;
  const sx = (col + 0.5) * cell;
  const sy = (row + 0.5) * cell;
  const ex = (col + dc * (len - 1) + 0.5) * cell;
  const ey = (row + dr * (len - 1) + 0.5) * cell;
  const dist = Math.hypot(ex - sx, ey - sy);
  const width = dist + thickness;
  const angle = Math.atan2(ey - sy, ex - sx);
  return {
    left: sx - thickness / 2,
    top: sy - thickness / 2,
    width,
    height: thickness,
    borderRadius: thickness / 2,
    transform: [
      { translateX: -width / 2 + thickness / 2 },
      { rotate: `${angle}rad` },
      { translateX: width / 2 - thickness / 2 },
    ],
  };
}

export default function LetterGrid({
  puzzle,
  cellSize,
  found,
  hintCell,
  onCellEnter,
  onPreview,
  onSelectionEnd,
}: Props) {
  const { size, grid } = puzzle;
  const boardSize = size * cellSize;

  const active = useSharedValue(0);
  const startR = useSharedValue(0);
  const startC = useSharedValue(0);
  const endR = useSharedValue(0);
  const endC = useSharedValue(0);

  const [wrongSel, setWrongSel] = useState<FoundSelection | null>(null);

  const emitPreview = useCallback(
    (r0: number, c0: number, r1: number, c1: number) => {
      onCellEnter();
      const dr = Math.sign(r1 - r0);
      const dc = Math.sign(c1 - c0);
      const len = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
      let word = '';
      for (let i = 0; i < len; i++) {
        word += grid[r0 + dr * i][c0 + dc * i];
      }
      onPreview(word);
    },
    [grid, onCellEnter, onPreview],
  );

  const finishSelection = useCallback(
    (r0: number, c0: number, r1: number, c1: number) => {
      onPreview('');
      const dr = Math.sign(r1 - r0);
      const dc = Math.sign(c1 - c0);
      const len = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
      if (len < 2) return;
      const result = onSelectionEnd(r0, c0, dr, dc, len);
      if (result === 'wrong') {
        const sel = { word: '', row: r0, col: c0, dr, dc, len, colorIndex: 0 };
        setWrongSel(sel);
        setTimeout(() => setWrongSel(null), 340);
      }
    },
    [onPreview, onSelectionEnd],
  );

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .maxPointers(1)
        .onBegin(e => {
          const c = Math.min(size - 1, Math.max(0, Math.floor(e.x / cellSize)));
          const r = Math.min(size - 1, Math.max(0, Math.floor(e.y / cellSize)));
          startR.value = r;
          startC.value = c;
          endR.value = r;
          endC.value = c;
          active.value = 1;
          runOnJS(emitPreview)(r, c, r, c);
        })
        .onUpdate(e => {
          const sx = (startC.value + 0.5) * cellSize;
          const sy = (startR.value + 0.5) * cellSize;
          const dx = e.x - sx;
          const dy = e.y - sy;
          const dist = Math.sqrt(dx * dx + dy * dy);

          let r = startR.value;
          let c = startC.value;
          if (dist > cellSize * 0.45) {
            let oct = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
            oct = ((oct % 8) + 8) % 8;
            const dc = OCT_DC[oct];
            const dr = OCT_DR[oct];
            let steps = Math.round(dist / cellSize);
            // Clamp so the selection never leaves the board.
            const maxC =
              dc === 0 ? steps : dc > 0 ? size - 1 - startC.value : startC.value;
            const maxR =
              dr === 0 ? steps : dr > 0 ? size - 1 - startR.value : startR.value;
            steps = Math.min(steps, maxC, maxR);
            r = startR.value + dr * steps;
            c = startC.value + dc * steps;
          }
          if (r !== endR.value || c !== endC.value) {
            endR.value = r;
            endC.value = c;
            runOnJS(emitPreview)(startR.value, startC.value, r, c);
          }
        })
        .onFinalize(() => {
          if (active.value === 1) {
            active.value = 0;
            runOnJS(finishSelection)(
              startR.value,
              startC.value,
              endR.value,
              endC.value,
            );
          }
        }),
    [
      size,
      cellSize,
      active,
      startR,
      startC,
      endR,
      endC,
      emitPreview,
      finishSelection,
    ],
  );

  const liveCapsuleStyle = useAnimatedStyle(() => {
    const thickness = cellSize * 0.74;
    const sx = (startC.value + 0.5) * cellSize;
    const sy = (startR.value + 0.5) * cellSize;
    const ex = (endC.value + 0.5) * cellSize;
    const ey = (endR.value + 0.5) * cellSize;
    const dx = ex - sx;
    const dy = ey - sy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const width = dist + thickness;
    const angle = Math.atan2(dy, dx);
    return {
      opacity: withTiming(active.value, { duration: 90 }),
      left: sx - thickness / 2,
      top: sy - thickness / 2,
      width,
      height: thickness,
      borderRadius: thickness / 2,
      transform: [
        { translateX: -width / 2 + thickness / 2 },
        { rotate: `${angle}rad` },
        { translateX: width / 2 - thickness / 2 },
      ],
    };
  });

  const cells = useMemo(() => {
    const out: React.ReactNode[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        out.push(
          <View
            key={`bg-${r}-${c}`}
            style={[
              styles.cellBg,
              {
                left: c * cellSize + 1.5,
                top: r * cellSize + 1.5,
                width: cellSize - 3,
                height: cellSize - 3,
                borderRadius: cellSize * 0.24,
              },
            ]}
          />,
        );
      }
    }
    return out;
  }, [size, cellSize]);

  const letters = useMemo(() => {
    const out: React.ReactNode[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        out.push(
          <Text
            key={`l-${r}-${c}`}
            allowFontScaling={false}
            style={[
              styles.letter,
              {
                left: c * cellSize,
                top: r * cellSize,
                width: cellSize,
                height: cellSize,
                fontSize: cellSize * 0.44,
                lineHeight: cellSize,
              },
            ]}>
            {grid[r][c]}
          </Text>,
        );
      }
    }
    return out;
  }, [grid, size, cellSize]);

  return (
    <GestureDetector gesture={pan}>
      <View
        style={[styles.board, { width: boardSize, height: boardSize }]}
        collapsable={false}>
        {cells}

        {found.map(f => {
          const frame = capsuleFrame(f.row, f.col, f.dr, f.dc, f.len, cellSize);
          return (
            // The rotation lives on this static wrapper: entering animations
            // overwrite `transform` while they run, so animating a rotated
            // view directly makes vertical/diagonal capsules flash flat.
            <View
              key={`f-${f.word}`}
              pointerEvents="none"
              style={[styles.capsuleWrap, frame]}>
              <Animated.View
                entering={ZoomIn.duration(260).easing(
                  Easing.out(Easing.back(1.4)),
                )}
                style={[
                  styles.capsuleFill,
                  {
                    backgroundColor:
                      wordColors[f.colorIndex % wordColors.length],
                    borderRadius: frame.borderRadius,
                  },
                ]}
              />
            </View>
          );
        })}

        {wrongSel && (
          <Animated.View
            entering={FadeIn.duration(60)}
            exiting={FadeOut.duration(180)}
            style={[
              styles.capsule,
              { backgroundColor: colors.danger },
              capsuleFrame(
                wrongSel.row,
                wrongSel.col,
                wrongSel.dr,
                wrongSel.dc,
                wrongSel.len,
                cellSize,
              ),
            ]}
          />
        )}

        <Animated.View
          style={[
            styles.capsule,
            { backgroundColor: colors.primary },
            liveCapsuleStyle,
          ]}
        />

        {hintCell && (
          <HintPulse
            key={`h-${hintCell.row}-${hintCell.col}`}
            row={hintCell.row}
            col={hintCell.col}
            cellSize={cellSize}
          />
        )}

        {letters}
      </View>
    </GestureDetector>
  );
}

function HintPulse({
  row,
  col,
  cellSize,
}: {
  row: number;
  col: number;
  cellSize: number;
}) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 550, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 550, easing: Easing.in(Easing.quad) }),
      ),
      -1,
    );
  }, [pulse]);

  const style = useAnimatedStyle(() => ({
    opacity: 0.35 + pulse.value * 0.55,
    transform: [{ scale: 0.92 + pulse.value * 0.14 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      entering={ZoomIn.duration(200)}
      exiting={FadeOut.duration(150)}
      style={[
        styles.hintRing,
        {
          left: col * cellSize + 1.5,
          top: row * cellSize + 1.5,
          width: cellSize - 3,
          height: cellSize - 3,
          borderRadius: cellSize * 0.24,
          borderWidth: Math.max(2.5, cellSize * 0.07),
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  board: {
    alignSelf: 'center',
  },
  cellBg: {
    position: 'absolute',
    backgroundColor: colors.cell,
  },
  capsule: {
    position: 'absolute',
    opacity: 0.85,
  },
  capsuleWrap: {
    position: 'absolute',
  },
  capsuleFill: {
    width: '100%',
    height: '100%',
    opacity: 0.85,
  },
  letter: {
    position: 'absolute',
    textAlign: 'center',
    color: colors.text,
    fontWeight: '800',
  },
  hintRing: {
    position: 'absolute',
    borderColor: colors.accent,
  },
});
