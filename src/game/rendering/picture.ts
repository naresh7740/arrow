import { PaintStyle, Skia, StrokeCap, StrokeJoin } from '@shopify/react-native-skia';
import type { Game } from '../engine/Game';
import { createViewport } from './viewport';

export function drawBoard(game: Game, width: number, height: number) {
  const viewport = createViewport(game.level.bounds, width, height);
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height));
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setStrokeJoin(StrokeJoin.Miter);
  paint.setStrokeCap(StrokeCap.Butt);

  for (const returning of [false, true]) {
    for (const arrow of game.arrows) {
      if (arrow.mode === 'removed' || (arrow.mode === 'returning') !== returning) continue;
      const points = arrow.points.map(viewport.toScreen);
      const path = Skia.Path.Make();
      path.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) path.lineTo(...points[i]);

      paint.setColor(Skia.Color(returning ? arrow.definition.failureColor : '#423a33'));
      paint.setStyle(PaintStyle.Stroke);
      paint.setStrokeWidth(arrow.definition.width * viewport.scale);
      canvas.drawPath(path, paint);

      const [x, y] = points[points.length - 1];
      const [dx, worldY] = arrow.definition.direction;
      const dy = -worldY;
      const size = viewport.scale * 0.27;
      const head = Skia.Path.Make();
      head.moveTo(x + dx * size, y + dy * size);
      head.lineTo(x - dx * size - dy * size, y - dy * size + dx * size);
      head.lineTo(x - dx * size + dy * size, y - dy * size - dx * size);
      head.close();
      paint.setStyle(PaintStyle.Fill);
      canvas.drawPath(head, paint);
    }
  }
  return recorder.finishRecordingAsPicture();
}

