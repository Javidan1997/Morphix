import * as T from 'three';

function canvasTexture(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d')!);
  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

export function paintFlakes() {
  const texture = canvasTexture(128, 128, context => {
    const image = context.createImageData(128, 128);
    let seed = 5099;
    for (let index = 0; index < image.data.length; index += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      image.data.set([120 + (seed & 15), 120 + ((seed >>> 11) & 15), 255, 255], index);
    }
    context.putImageData(image, 0, 0);
  });
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.setScalar(17);
  return texture;
}

// Retain the source grain in a lighter map that can take any upholstery dye.
export function upholsteryMap(source: T.Texture | null, suede: boolean) {
  const input = source?.image;
  if (!source || !(input instanceof HTMLImageElement || input instanceof ImageBitmap)) return null;
  const { width, height } = input;
  const texture = canvasTexture(width, height, context => {
    context.drawImage(input, 0, 0);
    const image = context.getImageData(0, 0, width, height);
    const baseline = suede ? 55 : 48;
    for (let index = 0; index < image.data.length; index += 4) {
      const value = 193 + (image.data[index] - baseline) * (suede ? 8 : 4);
      image.data[index] = image.data[index + 1] = image.data[index + 2] = value;
    }
    context.putImageData(image, 0, 0);
  });
  texture.colorSpace = T.SRGBColorSpace;
  texture.flipY = source.flipY;
  texture.wrapS = source.wrapS;
  texture.wrapT = source.wrapT;
  texture.repeat.copy(source.repeat);
  texture.offset.copy(source.offset);
  return texture;
}

// The source material can be separated by name, but some of its parts have no UVs.
// Project a shared spatial scale onto each face's dominant plane for those parts.
export function trimUvs(mesh: T.Mesh) {
  if (mesh.geometry.hasAttribute('uv')) return;
  const positions = mesh.geometry.getAttribute('position');
  const normals = mesh.geometry.getAttribute('normal');
  mesh.updateWorldMatrix(true, false);
  const point = new T.Vector3();
  const uv = new Float32Array(positions.count * 2);
  for (let index = 0; index < positions.count; index++) {
    point.fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld);
    const x = Math.abs(normals?.getX(index) ?? 0);
    const y = Math.abs(normals?.getY(index) ?? 0);
    const z = Math.abs(normals?.getZ(index) ?? 1);
    uv[index * 2] = x > y && x > z ? point.z : point.x;
    uv[index * 2 + 1] = y > z ? point.z : point.y;
  }
  mesh.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
}

export function displayMap(mode: 'road' | 'track') {
  const texture = canvasTexture(384, 224, context => {
    const panel = context.createLinearGradient(0, 0, 384, 224);
    panel.addColorStop(0, '#202735');
    panel.addColorStop(.65, '#0c1019');
    panel.addColorStop(1, '#080912');
    context.fillStyle = panel;
    context.fillRect(0, 0, 384, 224);

    const track = mode === 'track';
    context.fillStyle = '#c6cedd';
    context.font = '600 15px system-ui';
    context.fillText(track ? 'TRACK' : 'ROAD', 29, 37);
    context.textAlign = 'right';
    context.fillText('P', 352, 37);
    context.textAlign = 'center';
    context.lineWidth = 5;
    context.strokeStyle = track ? '#ff636d' : '#849fc9';
    context.beginPath();
    context.arc(192, 142, 66, Math.PI * .82, Math.PI * 1.96);
    context.stroke();
    context.strokeStyle = '#e9eef8';
    context.lineWidth = 1;
    for (let index = 0; index < 10; index++) {
      const angle = Math.PI * (.85 + index * .125);
      context.beginPath();
      context.moveTo(192 + Math.cos(angle) * 55, 142 + Math.sin(angle) * 55);
      context.lineTo(192 + Math.cos(angle) * 60, 142 + Math.sin(angle) * 60);
      context.stroke();
    }
    context.fillStyle = '#f1f3f9';
    context.font = '500 53px system-ui';
    context.fillText('0', 192, 149);
    context.font = '13px system-ui';
    context.fillText('km/h', 192, 172);
    context.fillStyle = '#96a1b3';
    context.textAlign = 'left';
    context.fillText('MOTOR 01', 27, 195);
  });
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

// Softly tapered closed section. The feature is sized around the actual A90 hatch.
function foil(span: number, chord: number, thickness: number, height: number, depth: number, material: T.Material) {
  const sections = 24;
  const contour = [[-.47,.10],[-.38,.42],[-.12,.49],[.36,.19],[.50,-.039],[.40,-.12],[-.10,-.39],[-.37,-.32]];
  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row <= sections; row++) {
    const across = row / sections * 2 - 1;
    const tip = across * across;
    for (const [z, y] of contour) {
      positions.push(across * span / 2, height + y * thickness - .027 * tip, depth + z * chord * (1 - .31 * tip) - .04 * tip);
      uv.push(row / sections, z + .5);
    }
    if (!row) continue;
    for (let column = 0; column < contour.length; column++) {
      const a = (row - 1) * contour.length + column;
      const b = (row - 1) * contour.length + (column + 1) % contour.length;
      indices.push(a, b, a + contour.length, b, b + contour.length, a + contour.length);
    }
  }
  for (let i = 1; i < contour.length - 1; i++) {
    const end = sections * contour.length;
    indices.push(0, i + 1, i, end, end + i, end + i + 1);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function supraAero(carbon: T.MeshPhysicalMaterial) {
  const material = carbon.clone();
  material.name = 'A90 exterior aero';
  material.side = T.DoubleSide;
  const lip = new T.Group();
  lip.name = 'Carbon ducktail';
  lip.add(foil(1.28, .152, .072, .967, -2.009, material));

  const wing = new T.Group();
  wing.name = 'GT rear wing';
  wing.add(foil(1.52, .247, .043, 1.222, -1.984, material));
  const support = new T.Shape()
    .moveTo(-1.989,.917).lineTo(-1.870,.920).lineTo(-1.817,1.018)
    .lineTo(-1.901,1.215).lineTo(-1.997,1.214).lineTo(-1.926,1.026).closePath();
  const geometry = new T.ExtrudeGeometry(support, { depth: .022, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2 });
  for (const side of [-1, 1]) {
    const post = new T.Mesh(geometry, material);
    post.rotation.y = -Math.PI / 2;
    post.position.x = side * .488;
    post.castShadow = true;
    wing.add(post);
  }
  return { lip, wing };
}
