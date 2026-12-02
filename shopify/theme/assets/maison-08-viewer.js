import { TrianglesDrawMode as sa, TriangleFanDrawMode as me, TriangleStripDrawMode as Ie, Loader as ia, LoaderUtils as ee, FileLoader as Ue, MeshPhysicalMaterial as G, Vector2 as Be, Color as J, LinearSRGBColorSpace as N, SRGBColorSpace as ae, SpotLight as ra, PointLight as Re, DirectionalLight as Je, Matrix4 as re, Vector3 as O, Quaternion as We, InstancedMesh as Ve, InstancedBufferAttribute as oa, Object3D as je, TextureLoader as ca, ImageBitmapLoader as ba, BufferAttribute as pe, InterleavedBuffer as la, InterleavedBufferAttribute as pa, LinearMipmapLinearFilter as Xe, NearestMipmapLinearFilter as da, LinearMipmapNearestFilter as fa, NearestMipmapNearestFilter as ha, LinearFilter as xe, NearestFilter as Ye, RepeatWrapping as ke, MirroredRepeatWrapping as ga, ClampToEdgeWrapping as ua, PointsMaterial as ma, Material as de, LineBasicMaterial as xa, MeshStandardMaterial as oe, DoubleSide as Qe, MeshBasicMaterial as $, PropertyBinding as ka, BufferGeometry as Ea, SkinnedMesh as wa, Mesh as H, LineSegments as Ra, Line as ja, LineLoop as Ta, Points as Fa, Group as fe, PerspectiveCamera as Aa, MathUtils as ie, OrthographicCamera as Ze, Skeleton as va, AnimationClip as Da, Bone as Sa, InterpolateDiscrete as La, InterpolateLinear as $e, Texture as Me, VectorKeyframeTrack as qe, NumberKeyframeTrack as Pe, QuaternionKeyframeTrack as Ke, ColorManagement as ye, FrontSide as Ma, Interpolant as qa, Box3 as Pa, Sphere as Ka, Scene as ea, BoxGeometry as ya, BackSide as Oa, MeshLambertMaterial as Ga, WebGLRenderer as _a, ACESFilmicToneMapping as Na, PCFShadowMap as za, PMREMGenerator as Ca, Spherical as Ha, HemisphereLight as Ia } from "three";
function Oe(p, a) {
  if (a === sa)
    return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."), p;
  if (a === me || a === Ie) {
    let e = p.getIndex();
    if (e === null) {
      const r = [], i = p.getAttribute("position");
      if (i !== void 0) {
        for (let o = 0; o < i.count; o++)
          r.push(o);
        p.setIndex(r), e = p.getIndex();
      } else
        return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."), p;
    }
    const n = e.count - 2, t = [];
    if (a === me)
      for (let r = 1; r <= n; r++)
        t.push(e.getX(0)), t.push(e.getX(r)), t.push(e.getX(r + 1));
    else
      for (let r = 0; r < n; r++)
        r % 2 === 0 ? (t.push(e.getX(r)), t.push(e.getX(r + 1)), t.push(e.getX(r + 2))) : (t.push(e.getX(r + 2)), t.push(e.getX(r + 1)), t.push(e.getX(r)));
    t.length / 3 !== n && console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");
    const s = p.clone();
    return s.setIndex(t), s.clearGroups(), s;
  } else
    return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:", a), p;
}
function Ua(p) {
  const a = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map(), n = p.clone();
  return aa(p, n, function(t, s) {
    a.set(s, t), e.set(t, s);
  }), n.traverse(function(t) {
    if (!t.isSkinnedMesh) return;
    const s = t, r = a.get(t), i = r.skeleton.bones;
    s.skeleton = r.skeleton.clone(), s.bindMatrix.copy(r.bindMatrix), s.skeleton.bones = i.map(function(o) {
      return e.get(o);
    }), s.bind(s.skeleton, s.bindMatrix);
  }), n;
}
function aa(p, a, e) {
  e(p, a);
  for (let n = 0; n < p.children.length; n++)
    aa(p.children[n], a.children[n], e);
}
class Ba extends ia {
  /**
   * Constructs a new glTF loader.
   *
   * @param {LoadingManager} [manager] - The loading manager.
   */
  constructor(a) {
    super(a), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(e) {
      return new Ya(e);
    }), this.register(function(e) {
      return new Qa(e);
    }), this.register(function(e) {
      return new rt(e);
    }), this.register(function(e) {
      return new ot(e);
    }), this.register(function(e) {
      return new ct(e);
    }), this.register(function(e) {
      return new $a(e);
    }), this.register(function(e) {
      return new et(e);
    }), this.register(function(e) {
      return new at(e);
    }), this.register(function(e) {
      return new tt(e);
    }), this.register(function(e) {
      return new Xa(e);
    }), this.register(function(e) {
      return new nt(e);
    }), this.register(function(e) {
      return new Za(e);
    }), this.register(function(e) {
      return new it(e);
    }), this.register(function(e) {
      return new st(e);
    }), this.register(function(e) {
      return new Wa(e);
    }), this.register(function(e) {
      return new Ge(e, w.EXT_MESHOPT_COMPRESSION);
    }), this.register(function(e) {
      return new Ge(e, w.KHR_MESHOPT_COMPRESSION);
    }), this.register(function(e) {
      return new bt(e);
    });
  }
  /**
   * Starts loading from the given URL and passes the loaded glTF asset
   * to the `onLoad()` callback.
   *
   * @param {string} url - The path/URL of the file to be loaded. This can also be a data URI.
   * @param {function(GLTFLoader~LoadObject)} onLoad - Executed when the loading process has been finished.
   * @param {onProgressCallback} onProgress - Executed while the loading is in progress.
   * @param {onErrorCallback} onError - Executed when errors occur.
   */
  load(a, e, n, t) {
    const s = this;
    let r;
    if (this.resourcePath !== "")
      r = this.resourcePath;
    else if (this.path !== "") {
      const c = ee.extractUrlBase(a);
      r = ee.resolveURL(c, this.path);
    } else
      r = ee.extractUrlBase(a);
    this.manager.itemStart(a);
    const i = function(c) {
      t ? t(c) : console.error(c), s.manager.itemError(a), s.manager.itemEnd(a);
    }, o = new Ue(this.manager);
    o.setPath(this.path), o.setResponseType("arraybuffer"), o.setRequestHeader(this.requestHeader), o.setWithCredentials(this.withCredentials), o.load(a, function(c) {
      try {
        s.parse(c, r, function(l) {
          e(l), s.manager.itemEnd(a);
        }, i);
      } catch (l) {
        i(l);
      }
    }, n, i);
  }
  /**
   * Sets the given Draco loader to this loader. Required for decoding assets
   * compressed with the `KHR_draco_mesh_compression` extension.
   *
   * @param {DRACOLoader} dracoLoader - The Draco loader to set.
   * @return {GLTFLoader} A reference to this loader.
   */
  setDRACOLoader(a) {
    return this.dracoLoader = a, this;
  }
  /**
   * Sets the given KTX2 loader to this loader. Required for loading KTX2
   * compressed textures.
   *
   * @param {KTX2Loader} ktx2Loader - The KTX2 loader to set.
   * @return {GLTFLoader} A reference to this loader.
   */
  setKTX2Loader(a) {
    return this.ktx2Loader = a, this;
  }
  /**
   * Sets the given meshopt decoder. Required for decoding assets
   * compressed with the `EXT_meshopt_compression` extension.
   *
   * @param {Object} meshoptDecoder - The meshopt decoder to set.
   * @return {GLTFLoader} A reference to this loader.
   */
  setMeshoptDecoder(a) {
    return this.meshoptDecoder = a, this;
  }
  /**
   * Registers a plugin callback. This API is internally used to implement the various
   * glTF extensions but can also used by third-party code to add additional logic
   * to the loader.
   *
   * @param {function(parser:GLTFParser)} callback - The callback function to register.
   * @return {GLTFLoader} A reference to this loader.
   */
  register(a) {
    return this.pluginCallbacks.indexOf(a) === -1 && this.pluginCallbacks.push(a), this;
  }
  /**
   * Unregisters a plugin callback.
   *
   * @param {Function} callback - The callback function to unregister.
   * @return {GLTFLoader} A reference to this loader.
   */
  unregister(a) {
    return this.pluginCallbacks.indexOf(a) !== -1 && this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(a), 1), this;
  }
  /**
   * Parses the given glTF data and returns the resulting group.
   *
   * @param {string|ArrayBuffer} data - The raw glTF data.
   * @param {string} path - The URL base path.
   * @param {function(GLTFLoader~LoadObject)} onLoad - Executed when the loading process has been finished.
   * @param {onErrorCallback} onError - Executed when errors occur.
   */
  parse(a, e, n, t) {
    let s;
    const r = {}, i = {}, o = new TextDecoder();
    if (typeof a == "string")
      s = JSON.parse(a);
    else if (a instanceof ArrayBuffer)
      if (o.decode(new Uint8Array(a, 0, 4)) === ta) {
        try {
          r[w.KHR_BINARY_GLTF] = new lt(a);
        } catch (b) {
          t && t(b);
          return;
        }
        s = JSON.parse(r[w.KHR_BINARY_GLTF].content);
      } else
        s = JSON.parse(o.decode(a));
    else
      s = a;
    if (s.asset === void 0 || s.asset.version[0] < 2) {
      t && t(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
      return;
    }
    const c = new jt(s, {
      path: e || this.resourcePath || "",
      crossOrigin: this.crossOrigin,
      requestHeader: this.requestHeader,
      manager: this.manager,
      ktx2Loader: this.ktx2Loader,
      meshoptDecoder: this.meshoptDecoder
    });
    c.fileLoader.setRequestHeader(this.requestHeader);
    for (let l = 0; l < this.pluginCallbacks.length; l++) {
      const b = this.pluginCallbacks[l](c);
      b.name || console.error("THREE.GLTFLoader: Invalid plugin found: missing name"), i[b.name] = b, r[b.name] = !0;
    }
    if (s.extensionsUsed)
      for (let l = 0; l < s.extensionsUsed.length; ++l) {
        const b = s.extensionsUsed[l], d = s.extensionsRequired || [];
        switch (b) {
          case w.KHR_MATERIALS_UNLIT:
            r[b] = new Va();
            break;
          case w.KHR_DRACO_MESH_COMPRESSION:
            r[b] = new pt(s, this.dracoLoader);
            break;
          case w.KHR_TEXTURE_TRANSFORM:
            r[b] = new dt();
            break;
          case w.KHR_MESH_QUANTIZATION:
            r[b] = new ft();
            break;
          default:
            d.indexOf(b) >= 0 && i[b] === void 0 && console.warn('THREE.GLTFLoader: Unknown extension "' + b + '".');
        }
      }
    c.setExtensions(r), c.setPlugins(i), c.parse(n, t);
  }
  /**
   * Async version of {@link GLTFLoader#parse}.
   *
   * @async
   * @param {string|ArrayBuffer} data - The raw glTF data.
   * @param {string} path - The URL base path.
   * @return {Promise<GLTFLoader~LoadObject>} A Promise that resolves with the loaded glTF when the parsing has been finished.
   */
  parseAsync(a, e) {
    const n = this;
    return new Promise(function(t, s) {
      n.parse(a, e, t, s);
    });
  }
}
function Ja() {
  let p = {};
  return {
    get: function(a) {
      return p[a];
    },
    add: function(a, e) {
      p[a] = e;
    },
    remove: function(a) {
      delete p[a];
    },
    removeAll: function() {
      p = {};
    }
  };
}
function v(p, a, e) {
  const n = p.json.materials[a];
  return n.extensions && n.extensions[e] ? n.extensions[e] : null;
}
const w = {
  KHR_BINARY_GLTF: "KHR_binary_glTF",
  KHR_DRACO_MESH_COMPRESSION: "KHR_draco_mesh_compression",
  KHR_LIGHTS_PUNCTUAL: "KHR_lights_punctual",
  KHR_MATERIALS_CLEARCOAT: "KHR_materials_clearcoat",
  KHR_MATERIALS_DISPERSION: "KHR_materials_dispersion",
  KHR_MATERIALS_IOR: "KHR_materials_ior",
  KHR_MATERIALS_SHEEN: "KHR_materials_sheen",
  KHR_MATERIALS_SPECULAR: "KHR_materials_specular",
  KHR_MATERIALS_TRANSMISSION: "KHR_materials_transmission",
  KHR_MATERIALS_IRIDESCENCE: "KHR_materials_iridescence",
  KHR_MATERIALS_ANISOTROPY: "KHR_materials_anisotropy",
  KHR_MATERIALS_UNLIT: "KHR_materials_unlit",
  KHR_MATERIALS_VOLUME: "KHR_materials_volume",
  KHR_TEXTURE_BASISU: "KHR_texture_basisu",
  KHR_TEXTURE_TRANSFORM: "KHR_texture_transform",
  KHR_MESH_QUANTIZATION: "KHR_mesh_quantization",
  KHR_MATERIALS_EMISSIVE_STRENGTH: "KHR_materials_emissive_strength",
  EXT_MATERIALS_BUMP: "EXT_materials_bump",
  EXT_TEXTURE_WEBP: "EXT_texture_webp",
  EXT_TEXTURE_AVIF: "EXT_texture_avif",
  EXT_MESHOPT_COMPRESSION: "EXT_meshopt_compression",
  KHR_MESHOPT_COMPRESSION: "KHR_meshopt_compression",
  EXT_MESH_GPU_INSTANCING: "EXT_mesh_gpu_instancing"
};
class Wa {
  constructor(a) {
    this.parser = a, this.name = w.KHR_LIGHTS_PUNCTUAL, this.cache = { refs: {}, uses: {} };
  }
  _markDefs() {
    const a = this.parser, e = this.parser.json.nodes || [];
    for (let n = 0, t = e.length; n < t; n++) {
      const s = e[n];
      s.extensions && s.extensions[this.name] && s.extensions[this.name].light !== void 0 && a._addNodeRef(this.cache, s.extensions[this.name].light);
    }
  }
  _loadLight(a) {
    const e = this.parser, n = "light:" + a;
    let t = e.cache.get(n);
    if (t) return t;
    const s = e.json, o = ((s.extensions && s.extensions[this.name] || {}).lights || [])[a];
    let c;
    const l = new J(16777215);
    o.color !== void 0 && l.setRGB(o.color[0], o.color[1], o.color[2], N);
    const b = o.range !== void 0 ? o.range : 0;
    switch (o.type) {
      case "directional":
        c = new Je(l), c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      case "point":
        c = new Re(l), c.distance = b;
        break;
      case "spot":
        c = new ra(l), c.distance = b, o.spot = o.spot || {}, o.spot.innerConeAngle = o.spot.innerConeAngle !== void 0 ? o.spot.innerConeAngle : 0, o.spot.outerConeAngle = o.spot.outerConeAngle !== void 0 ? o.spot.outerConeAngle : Math.PI / 4, c.angle = o.spot.outerConeAngle, c.penumbra = 1 - o.spot.innerConeAngle / o.spot.outerConeAngle, c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      default:
        throw new Error("THREE.GLTFLoader: Unexpected light type: " + o.type);
    }
    return c.position.set(0, 0, 0), y(c, o), o.intensity !== void 0 && (c.intensity = o.intensity), c.name = e.createUniqueName(o.name || "light_" + a), t = Promise.resolve(c), e.cache.add(n, t), t;
  }
  getDependency(a, e) {
    if (a === "light")
      return this._loadLight(e);
  }
  createNodeAttachment(a) {
    const e = this, n = this.parser, s = n.json.nodes[a], i = (s.extensions && s.extensions[this.name] || {}).light;
    return i === void 0 ? null : this._loadLight(i).then(function(o) {
      return n._getNodeRef(e.cache, i, o);
    });
  }
}
class Va {
  constructor() {
    this.name = w.KHR_MATERIALS_UNLIT;
  }
  getMaterialType() {
    return $;
  }
  extendParams(a, e, n) {
    const t = [];
    a.color = new J(1, 1, 1), a.opacity = 1;
    const s = e.pbrMetallicRoughness;
    if (s) {
      if (Array.isArray(s.baseColorFactor)) {
        const r = s.baseColorFactor;
        a.color.setRGB(r[0], r[1], r[2], N), a.opacity = r[3];
      }
      s.baseColorTexture !== void 0 && t.push(n.assignTexture(a, "map", s.baseColorTexture, ae));
    }
    return Promise.all(t);
  }
}
class Xa {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_EMISSIVE_STRENGTH;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    return n === null || n.emissiveStrength !== void 0 && (e.emissiveIntensity = n.emissiveStrength), Promise.resolve();
  }
}
class Ya {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_CLEARCOAT;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    if (n.clearcoatFactor !== void 0 && (e.clearcoat = n.clearcoatFactor), n.clearcoatTexture !== void 0 && t.push(this.parser.assignTexture(e, "clearcoatMap", n.clearcoatTexture)), n.clearcoatRoughnessFactor !== void 0 && (e.clearcoatRoughness = n.clearcoatRoughnessFactor), n.clearcoatRoughnessTexture !== void 0 && t.push(this.parser.assignTexture(e, "clearcoatRoughnessMap", n.clearcoatRoughnessTexture)), n.clearcoatNormalTexture !== void 0 && (t.push(this.parser.assignTexture(e, "clearcoatNormalMap", n.clearcoatNormalTexture)), n.clearcoatNormalTexture.scale !== void 0)) {
      const s = n.clearcoatNormalTexture.scale;
      e.clearcoatNormalScale = new Be(s, s);
    }
    return Promise.all(t);
  }
}
class Qa {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_DISPERSION;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    return n === null || (e.dispersion = n.dispersion !== void 0 ? n.dispersion : 0), Promise.resolve();
  }
}
class Za {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_IRIDESCENCE;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    return n.iridescenceFactor !== void 0 && (e.iridescence = n.iridescenceFactor), n.iridescenceTexture !== void 0 && t.push(this.parser.assignTexture(e, "iridescenceMap", n.iridescenceTexture)), n.iridescenceIor !== void 0 && (e.iridescenceIOR = n.iridescenceIor), e.iridescenceThicknessRange === void 0 && (e.iridescenceThicknessRange = [100, 400]), n.iridescenceThicknessMinimum !== void 0 && (e.iridescenceThicknessRange[0] = n.iridescenceThicknessMinimum), n.iridescenceThicknessMaximum !== void 0 && (e.iridescenceThicknessRange[1] = n.iridescenceThicknessMaximum), n.iridescenceThicknessTexture !== void 0 && t.push(this.parser.assignTexture(e, "iridescenceThicknessMap", n.iridescenceThicknessTexture)), Promise.all(t);
  }
}
class $a {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_SHEEN;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    if (e.sheenColor = new J(0, 0, 0), e.sheenRoughness = 0, e.sheen = 1, n.sheenColorFactor !== void 0) {
      const s = n.sheenColorFactor;
      e.sheenColor.setRGB(s[0], s[1], s[2], N);
    }
    return n.sheenRoughnessFactor !== void 0 && (e.sheenRoughness = n.sheenRoughnessFactor), n.sheenColorTexture !== void 0 && t.push(this.parser.assignTexture(e, "sheenColorMap", n.sheenColorTexture, ae)), n.sheenRoughnessTexture !== void 0 && t.push(this.parser.assignTexture(e, "sheenRoughnessMap", n.sheenRoughnessTexture)), Promise.all(t);
  }
}
class et {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_TRANSMISSION;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    return n.transmissionFactor !== void 0 && (e.transmission = n.transmissionFactor), n.transmissionTexture !== void 0 && t.push(this.parser.assignTexture(e, "transmissionMap", n.transmissionTexture)), Promise.all(t);
  }
}
class at {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_VOLUME;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    e.thickness = n.thicknessFactor !== void 0 ? n.thicknessFactor : 0, n.thicknessTexture !== void 0 && t.push(this.parser.assignTexture(e, "thicknessMap", n.thicknessTexture)), e.attenuationDistance = n.attenuationDistance || 1 / 0;
    const s = n.attenuationColor || [1, 1, 1];
    return e.attenuationColor = new J().setRGB(s[0], s[1], s[2], N), Promise.all(t);
  }
}
class tt {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_IOR;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    return n === null || (e.ior = n.ior !== void 0 ? n.ior : 1.5), Promise.resolve();
  }
}
class nt {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_SPECULAR;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    e.specularIntensity = n.specularFactor !== void 0 ? n.specularFactor : 1, n.specularTexture !== void 0 && t.push(this.parser.assignTexture(e, "specularIntensityMap", n.specularTexture));
    const s = n.specularColorFactor || [1, 1, 1];
    return e.specularColor = new J().setRGB(s[0], s[1], s[2], N), n.specularColorTexture !== void 0 && t.push(this.parser.assignTexture(e, "specularColorMap", n.specularColorTexture, ae)), Promise.all(t);
  }
}
class st {
  constructor(a) {
    this.parser = a, this.name = w.EXT_MATERIALS_BUMP;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    return e.bumpScale = n.bumpFactor !== void 0 ? n.bumpFactor : 1, n.bumpTexture !== void 0 && t.push(this.parser.assignTexture(e, "bumpMap", n.bumpTexture)), Promise.all(t);
  }
}
class it {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_ANISOTROPY;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? G : null;
  }
  extendMaterialParams(a, e) {
    const n = v(this.parser, a, this.name);
    if (n === null) return Promise.resolve();
    const t = [];
    return n.anisotropyStrength !== void 0 && (e.anisotropy = n.anisotropyStrength), n.anisotropyRotation !== void 0 && (e.anisotropyRotation = n.anisotropyRotation), n.anisotropyTexture !== void 0 && t.push(this.parser.assignTexture(e, "anisotropyMap", n.anisotropyTexture)), Promise.all(t);
  }
}
class rt {
  constructor(a) {
    this.parser = a, this.name = w.KHR_TEXTURE_BASISU;
  }
  loadTexture(a) {
    const e = this.parser, n = e.json, t = n.textures[a];
    if (!t.extensions || !t.extensions[this.name])
      return null;
    const s = t.extensions[this.name], r = e.options.ktx2Loader;
    if (!r) {
      if (n.extensionsRequired && n.extensionsRequired.indexOf(this.name) >= 0)
        throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");
      return null;
    }
    return e.loadTextureImage(a, s.source, r);
  }
}
class ot {
  constructor(a) {
    this.parser = a, this.name = w.EXT_TEXTURE_WEBP;
  }
  loadTexture(a) {
    const e = this.name, n = this.parser, t = n.json, s = t.textures[a];
    if (!s.extensions || !s.extensions[e])
      return null;
    const r = s.extensions[e], i = t.images[r.source];
    let o = n.textureLoader;
    if (i.uri) {
      const c = n.options.manager.getHandler(i.uri);
      c !== null && (o = c);
    }
    return n.loadTextureImage(a, r.source, o);
  }
}
class ct {
  constructor(a) {
    this.parser = a, this.name = w.EXT_TEXTURE_AVIF;
  }
  loadTexture(a) {
    const e = this.name, n = this.parser, t = n.json, s = t.textures[a];
    if (!s.extensions || !s.extensions[e])
      return null;
    const r = s.extensions[e], i = t.images[r.source];
    let o = n.textureLoader;
    if (i.uri) {
      const c = n.options.manager.getHandler(i.uri);
      c !== null && (o = c);
    }
    return n.loadTextureImage(a, r.source, o);
  }
}
class Ge {
  constructor(a, e) {
    this.name = e, this.parser = a;
  }
  loadBufferView(a) {
    const e = this.parser.json, n = e.bufferViews[a];
    if (n.extensions && n.extensions[this.name]) {
      const t = n.extensions[this.name], s = this.parser.getDependency("buffer", t.buffer), r = this.parser.options.meshoptDecoder;
      if (!r || !r.supported) {
        if (e.extensionsRequired && e.extensionsRequired.indexOf(this.name) >= 0)
          throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");
        return null;
      }
      return s.then(function(i) {
        const o = t.byteOffset || 0, c = t.byteLength || 0, l = t.count, b = t.byteStride, d = new Uint8Array(i, o, c);
        return r.decodeGltfBufferAsync ? r.decodeGltfBufferAsync(l, b, d, t.mode, t.filter).then(function(f) {
          return f.buffer;
        }) : r.ready.then(function() {
          const f = new ArrayBuffer(l * b);
          return r.decodeGltfBuffer(new Uint8Array(f), l, b, d, t.mode, t.filter), f;
        });
      });
    } else
      return null;
  }
}
class bt {
  constructor(a) {
    this.name = w.EXT_MESH_GPU_INSTANCING, this.parser = a;
  }
  createNodeMesh(a) {
    const e = this.parser.json, n = e.nodes[a];
    if (!n.extensions || !n.extensions[this.name] || n.mesh === void 0)
      return null;
    const t = e.meshes[n.mesh];
    for (const c of t.primitives)
      if (c.mode !== P.TRIANGLES && c.mode !== P.TRIANGLE_STRIP && c.mode !== P.TRIANGLE_FAN && c.mode !== void 0)
        return null;
    const r = n.extensions[this.name].attributes, i = [], o = {};
    for (const c in r)
      i.push(this.parser.getDependency("accessor", r[c]).then((l) => (o[c] = l, o[c])));
    return i.length < 1 ? null : (i.push(this.parser.createNodeMesh(a)), Promise.all(i).then((c) => {
      const l = c.pop(), b = l.isGroup ? l.children : [l], d = c[0].count, f = [];
      for (const x of b) {
        const R = new re(), k = new O(), h = new We(), g = new O(1, 1, 1), u = new Ve(x.geometry, x.material, d);
        for (let m = 0; m < d; m++)
          o.TRANSLATION && k.fromBufferAttribute(o.TRANSLATION, m), o.ROTATION && h.fromBufferAttribute(o.ROTATION, m), o.SCALE && g.fromBufferAttribute(o.SCALE, m), u.setMatrixAt(m, R.compose(k, h, g));
        for (const m in o)
          if (m === "_COLOR_0") {
            const E = o[m];
            u.instanceColor = new oa(E.array, E.itemSize, E.normalized);
          } else m !== "TRANSLATION" && m !== "ROTATION" && m !== "SCALE" && x.geometry.setAttribute(m, o[m]);
        je.prototype.copy.call(u, x), this.parser.assignFinalMaterial(u), f.push(u);
      }
      return l.isGroup ? (l.clear(), l.add(...f), l) : f[0];
    }));
  }
}
const ta = "glTF", Z = 12, _e = { JSON: 1313821514, BIN: 5130562 };
class lt {
  constructor(a) {
    this.name = w.KHR_BINARY_GLTF, this.content = null, this.body = null;
    const e = new DataView(a, 0, Z), n = new TextDecoder();
    if (this.header = {
      magic: n.decode(new Uint8Array(a.slice(0, 4))),
      version: e.getUint32(4, !0),
      length: e.getUint32(8, !0)
    }, this.header.magic !== ta)
      throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
    if (this.header.version < 2)
      throw new Error("THREE.GLTFLoader: Legacy binary file detected.");
    const t = this.header.length - Z, s = new DataView(a, Z);
    let r = 0;
    for (; r < t; ) {
      const i = s.getUint32(r, !0);
      r += 4;
      const o = s.getUint32(r, !0);
      if (r += 4, o === _e.JSON) {
        const c = new Uint8Array(a, Z + r, i);
        this.content = n.decode(c);
      } else if (o === _e.BIN) {
        const c = Z + r;
        this.body = a.slice(c, c + i);
      }
      r += i;
    }
    if (this.content === null)
      throw new Error("THREE.GLTFLoader: JSON content not found.");
  }
}
class pt {
  constructor(a, e) {
    if (!e)
      throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
    this.name = w.KHR_DRACO_MESH_COMPRESSION, this.json = a, this.dracoLoader = e, this.dracoLoader.preload();
  }
  decodePrimitive(a, e) {
    const n = this.json, t = this.dracoLoader, s = a.extensions[this.name].bufferView, r = a.extensions[this.name].attributes, i = {}, o = {}, c = {};
    for (const l in r) {
      const b = Ee[l] || l.toLowerCase();
      i[b] = r[l];
    }
    for (const l in a.attributes) {
      const b = Ee[l] || l.toLowerCase();
      if (r[l] !== void 0) {
        const d = n.accessors[a.attributes[l]], f = Q[d.componentType];
        c[b] = f.name, o[b] = d.normalized === !0;
      }
    }
    return e.getDependency("bufferView", s).then(function(l) {
      return new Promise(function(b, d) {
        t.decodeDracoFile(l, function(f) {
          for (const x in f.attributes) {
            const R = f.attributes[x], k = o[x];
            k !== void 0 && (R.normalized = k);
          }
          b(f);
        }, i, c, N, d);
      });
    });
  }
}
class dt {
  constructor() {
    this.name = w.KHR_TEXTURE_TRANSFORM;
  }
  extendTexture(a, e) {
    return (e.texCoord === void 0 || e.texCoord === a.channel) && e.offset === void 0 && e.rotation === void 0 && e.scale === void 0 || (a = a.clone(), e.texCoord !== void 0 && (a.channel = e.texCoord), e.offset !== void 0 && a.offset.fromArray(e.offset), e.rotation !== void 0 && (a.rotation = e.rotation), e.scale !== void 0 && a.repeat.fromArray(e.scale), a.needsUpdate = !0), a;
  }
}
class ft {
  constructor() {
    this.name = w.KHR_MESH_QUANTIZATION;
  }
}
class na extends qa {
  constructor(a, e, n, t) {
    super(a, e, n, t);
  }
  copySampleValue_(a) {
    const e = this.resultBuffer, n = this.sampleValues, t = this.valueSize, s = a * t * 3 + t;
    for (let r = 0; r !== t; r++)
      e[r] = n[s + r];
    return e;
  }
  interpolate_(a, e, n, t) {
    const s = this.resultBuffer, r = this.sampleValues, i = this.valueSize, o = i * 2, c = i * 3, l = t - e, b = (n - e) / l, d = b * b, f = d * b, x = a * c, R = x - c, k = -2 * f + 3 * d, h = f - d, g = 1 - k, u = h - d + b;
    for (let m = 0; m !== i; m++) {
      const E = r[R + m + i], F = r[R + m + o] * l, A = r[x + m + i], S = r[x + m] * l;
      s[m] = g * E + u * F + k * A + h * S;
    }
    return s;
  }
}
const ht = new We();
class gt extends na {
  interpolate_(a, e, n, t) {
    const s = super.interpolate_(a, e, n, t);
    return ht.fromArray(s).normalize().toArray(s), s;
  }
}
const P = {
  POINTS: 0,
  LINES: 1,
  LINE_LOOP: 2,
  LINE_STRIP: 3,
  TRIANGLES: 4,
  TRIANGLE_STRIP: 5,
  TRIANGLE_FAN: 6
}, Q = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
}, Ne = {
  9728: Ye,
  9729: xe,
  9984: ha,
  9985: fa,
  9986: da,
  9987: Xe
}, ze = {
  33071: ua,
  33648: ga,
  10497: ke
}, he = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16
}, Ee = {
  POSITION: "position",
  NORMAL: "normal",
  TANGENT: "tangent",
  TEXCOORD_0: "uv",
  TEXCOORD_1: "uv1",
  TEXCOORD_2: "uv2",
  TEXCOORD_3: "uv3",
  COLOR_0: "color",
  WEIGHTS_0: "skinWeight",
  JOINTS_0: "skinIndex"
}, C = {
  scale: "scale",
  translation: "position",
  rotation: "quaternion",
  weights: "morphTargetInfluences"
}, ut = {
  CUBICSPLINE: void 0,
  // We use a custom interpolant (GLTFCubicSplineInterpolation) for CUBICSPLINE tracks. Each
  // keyframe track will be initialized with a default interpolation type, then modified.
  LINEAR: $e,
  STEP: La
}, ge = {
  OPAQUE: "OPAQUE",
  MASK: "MASK",
  BLEND: "BLEND"
};
function mt(p) {
  return p.DefaultMaterial === void 0 && (p.DefaultMaterial = new oe({
    color: 16777215,
    emissive: 0,
    metalness: 1,
    roughness: 1,
    transparent: !1,
    depthTest: !0,
    side: Ma
  })), p.DefaultMaterial;
}
function B(p, a, e) {
  for (const n in e.extensions)
    p[n] === void 0 && (a.userData.gltfExtensions = a.userData.gltfExtensions || {}, a.userData.gltfExtensions[n] = e.extensions[n]);
}
function y(p, a) {
  a.extras !== void 0 && (typeof a.extras == "object" ? Object.assign(p.userData, a.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + a.extras));
}
function xt(p, a, e) {
  let n = !1, t = !1, s = !1;
  for (let c = 0, l = a.length; c < l; c++) {
    const b = a[c];
    if (b.POSITION !== void 0 && (n = !0), b.NORMAL !== void 0 && (t = !0), b.COLOR_0 !== void 0 && (s = !0), n && t && s) break;
  }
  if (!n && !t && !s) return Promise.resolve(p);
  const r = [], i = [], o = [];
  for (let c = 0, l = a.length; c < l; c++) {
    const b = a[c];
    if (n) {
      const d = b.POSITION !== void 0 ? e.getDependency("accessor", b.POSITION) : p.attributes.position;
      r.push(d);
    }
    if (t) {
      const d = b.NORMAL !== void 0 ? e.getDependency("accessor", b.NORMAL) : p.attributes.normal;
      i.push(d);
    }
    if (s) {
      const d = b.COLOR_0 !== void 0 ? e.getDependency("accessor", b.COLOR_0) : p.attributes.color;
      o.push(d);
    }
  }
  return Promise.all([
    Promise.all(r),
    Promise.all(i),
    Promise.all(o)
  ]).then(function(c) {
    const l = c[0], b = c[1], d = c[2];
    return n && (p.morphAttributes.position = l), t && (p.morphAttributes.normal = b), s && (p.morphAttributes.color = d), p.morphTargetsRelative = !0, p;
  });
}
function kt(p, a) {
  if (p.updateMorphTargets(), a.weights !== void 0)
    for (let e = 0, n = a.weights.length; e < n; e++)
      p.morphTargetInfluences[e] = a.weights[e];
  if (a.extras && Array.isArray(a.extras.targetNames)) {
    const e = a.extras.targetNames;
    if (p.morphTargetInfluences.length === e.length) {
      p.morphTargetDictionary = {};
      for (let n = 0, t = e.length; n < t; n++)
        p.morphTargetDictionary[e[n]] = n;
    } else
      console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
  }
}
function Et(p) {
  let a;
  const e = p.extensions && p.extensions[w.KHR_DRACO_MESH_COMPRESSION];
  if (e ? a = "draco:" + e.bufferView + ":" + e.indices + ":" + ue(e.attributes) : a = p.indices + ":" + ue(p.attributes) + ":" + p.mode, p.targets !== void 0)
    for (let n = 0, t = p.targets.length; n < t; n++)
      a += ":" + ue(p.targets[n]);
  return a;
}
function ue(p) {
  let a = "";
  const e = Object.keys(p).sort();
  for (let n = 0, t = e.length; n < t; n++)
    a += e[n] + ":" + p[e[n]] + ";";
  return a;
}
function we(p) {
  switch (p) {
    case Int8Array:
      return 1 / 127;
    case Uint8Array:
      return 1 / 255;
    case Int16Array:
      return 1 / 32767;
    case Uint16Array:
      return 1 / 65535;
    default:
      throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
  }
}
function wt(p) {
  return p.search(/\.jpe?g($|\?)/i) > 0 || p.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : p.search(/\.webp($|\?)/i) > 0 || p.search(/^data\:image\/webp/) === 0 ? "image/webp" : p.search(/\.ktx2($|\?)/i) > 0 || p.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
}
const Rt = new re();
class jt {
  constructor(a = {}, e = {}) {
    this.json = a, this.extensions = {}, this.plugins = {}, this.options = e, this.cache = new Ja(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = { refs: {}, uses: {} }, this.cameraCache = { refs: {}, uses: {} }, this.lightCache = { refs: {}, uses: {} }, this.sourceCache = {}, this.textureCache = {}, this.nodeNamesUsed = {};
    let n = !1, t = -1, s = !1, r = -1;
    if (typeof navigator < "u" && typeof navigator.userAgent < "u") {
      const i = navigator.userAgent;
      n = /^((?!chrome|android).)*safari/i.test(i) === !0;
      const o = i.match(/Version\/(\d+)/);
      t = n && o ? parseInt(o[1], 10) : -1, s = i.indexOf("Firefox") > -1, r = s ? i.match(/Firefox\/([0-9]+)\./)[1] : -1;
    }
    typeof createImageBitmap > "u" || n && t < 17 || s && r < 98 ? this.textureLoader = new ca(this.options.manager) : this.textureLoader = new ba(this.options.manager), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new Ue(this.options.manager), this.fileLoader.setResponseType("arraybuffer"), this.options.crossOrigin === "use-credentials" && this.fileLoader.setWithCredentials(!0);
  }
  setExtensions(a) {
    this.extensions = a;
  }
  setPlugins(a) {
    this.plugins = a;
  }
  parse(a, e) {
    const n = this, t = this.json, s = this.extensions;
    this.cache.removeAll(), this.nodeCache = {}, this._invokeAll(function(r) {
      return r._markDefs && r._markDefs();
    }), Promise.all(this._invokeAll(function(r) {
      return r.beforeRoot && r.beforeRoot();
    })).then(function() {
      return Promise.all([
        n.getDependencies("scene"),
        n.getDependencies("animation"),
        n.getDependencies("camera")
      ]);
    }).then(function(r) {
      const i = {
        scene: r[0][t.scene || 0],
        scenes: r[0],
        animations: r[1],
        cameras: r[2],
        asset: t.asset,
        parser: n,
        userData: {}
      };
      return B(s, i, t), y(i, t), Promise.all(n._invokeAll(function(o) {
        return o.afterRoot && o.afterRoot(i);
      })).then(function() {
        for (const o of i.scenes)
          o.updateMatrixWorld();
        a(i);
      });
    }).catch(e);
  }
  /**
   * Marks the special nodes/meshes in json for efficient parse.
   *
   * @private
   */
  _markDefs() {
    const a = this.json.nodes || [], e = this.json.skins || [], n = this.json.meshes || [];
    for (let t = 0, s = e.length; t < s; t++) {
      const r = e[t].joints;
      for (let i = 0, o = r.length; i < o; i++)
        a[r[i]].isBone = !0;
    }
    for (let t = 0, s = a.length; t < s; t++) {
      const r = a[t];
      r.mesh !== void 0 && (this._addNodeRef(this.meshCache, r.mesh), r.skin !== void 0 && (n[r.mesh].isSkinnedMesh = !0)), r.camera !== void 0 && this._addNodeRef(this.cameraCache, r.camera);
    }
  }
  /**
   * Counts references to shared node / Object3D resources. These resources
   * can be reused, or "instantiated", at multiple nodes in the scene
   * hierarchy. Mesh, Camera, and Light instances are instantiated and must
   * be marked. Non-scenegraph resources (like Materials, Geometries, and
   * Textures) can be reused directly and are not marked here.
   *
   * Example: CesiumMilkTruck sample model reuses "Wheel" meshes.
   *
   * @private
   * @param {Object} cache
   * @param {Object3D} index
   */
  _addNodeRef(a, e) {
    e !== void 0 && (a.refs[e] === void 0 && (a.refs[e] = a.uses[e] = 0), a.refs[e]++);
  }
  /**
   * Returns a reference to a shared resource, cloning it if necessary.
   *
   * @private
   * @param {Object} cache
   * @param {number} index
   * @param {Object} object
   * @return {Object}
   */
  _getNodeRef(a, e, n) {
    if (a.refs[e] <= 1) return n;
    const t = n.clone(), s = (r, i) => {
      const o = this.associations.get(r);
      o != null && this.associations.set(i, o);
      for (const [c, l] of r.children.entries())
        s(l, i.children[c]);
    };
    return s(n, t), t.name += "_instance_" + a.uses[e]++, t;
  }
  _invokeOne(a) {
    const e = Object.values(this.plugins);
    e.push(this);
    for (let n = 0; n < e.length; n++) {
      const t = a(e[n]);
      if (t) return t;
    }
    return null;
  }
  _invokeAll(a) {
    const e = Object.values(this.plugins);
    e.unshift(this);
    const n = [];
    for (let t = 0; t < e.length; t++) {
      const s = a(e[t]);
      s && n.push(s);
    }
    return n;
  }
  /**
   * Requests the specified dependency asynchronously, with caching.
   *
   * @private
   * @param {string} type
   * @param {number} index
   * @return {Promise<Object3D|Material|Texture|AnimationClip|ArrayBuffer|Object>}
   */
  getDependency(a, e) {
    const n = a + ":" + e;
    let t = this.cache.get(n);
    if (!t) {
      switch (a) {
        case "scene":
          t = this.loadScene(e);
          break;
        case "node":
          t = this._invokeOne(function(s) {
            return s.loadNode && s.loadNode(e);
          });
          break;
        case "mesh":
          t = this._invokeOne(function(s) {
            return s.loadMesh && s.loadMesh(e);
          });
          break;
        case "accessor":
          t = this.loadAccessor(e);
          break;
        case "bufferView":
          t = this._invokeOne(function(s) {
            return s.loadBufferView && s.loadBufferView(e);
          });
          break;
        case "buffer":
          t = this.loadBuffer(e);
          break;
        case "material":
          t = this._invokeOne(function(s) {
            return s.loadMaterial && s.loadMaterial(e);
          });
          break;
        case "texture":
          t = this._invokeOne(function(s) {
            return s.loadTexture && s.loadTexture(e);
          });
          break;
        case "skin":
          t = this.loadSkin(e);
          break;
        case "animation":
          t = this._invokeOne(function(s) {
            return s.loadAnimation && s.loadAnimation(e);
          });
          break;
        case "camera":
          t = this.loadCamera(e);
          break;
        default:
          if (t = this._invokeOne(function(s) {
            return s != this && s.getDependency && s.getDependency(a, e);
          }), !t)
            throw new Error("Unknown type: " + a);
          break;
      }
      this.cache.add(n, t);
    }
    return t;
  }
  /**
   * Requests all dependencies of the specified type asynchronously, with caching.
   *
   * @private
   * @param {string} type
   * @return {Promise<Array<Object>>}
   */
  getDependencies(a) {
    let e = this.cache.get(a);
    if (!e) {
      const n = this, t = this.json[a + (a === "mesh" ? "es" : "s")] || [];
      e = Promise.all(t.map(function(s, r) {
        return n.getDependency(a, r);
      })), this.cache.add(a, e);
    }
    return e;
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
   *
   * @private
   * @param {number} bufferIndex
   * @return {Promise<ArrayBuffer>}
   */
  loadBuffer(a) {
    const e = this.json.buffers[a], n = this.fileLoader;
    if (e.type && e.type !== "arraybuffer")
      throw new Error("THREE.GLTFLoader: " + e.type + " buffer type is not supported.");
    if (e.uri === void 0 && a === 0)
      return Promise.resolve(this.extensions[w.KHR_BINARY_GLTF].body);
    const t = this.options;
    return new Promise(function(s, r) {
      n.load(ee.resolveURL(e.uri, t.path), s, void 0, function() {
        r(new Error('THREE.GLTFLoader: Failed to load buffer "' + e.uri + '".'));
      });
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
   *
   * @private
   * @param {number} bufferViewIndex
   * @return {Promise<ArrayBuffer>}
   */
  loadBufferView(a) {
    const e = this.json.bufferViews[a];
    return this.getDependency("buffer", e.buffer).then(function(n) {
      const t = e.byteLength || 0, s = e.byteOffset || 0;
      return n.slice(s, s + t);
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#accessors
   *
   * @private
   * @param {number} accessorIndex
   * @return {Promise<BufferAttribute|InterleavedBufferAttribute>}
   */
  loadAccessor(a) {
    const e = this, n = this.json, t = this.json.accessors[a];
    if (t.bufferView === void 0 && t.sparse === void 0) {
      const r = he[t.type], i = Q[t.componentType], o = t.normalized === !0, c = new i(t.count * r);
      return Promise.resolve(new pe(c, r, o));
    }
    const s = [];
    return t.bufferView !== void 0 ? s.push(this.getDependency("bufferView", t.bufferView)) : s.push(null), t.sparse !== void 0 && (s.push(this.getDependency("bufferView", t.sparse.indices.bufferView)), s.push(this.getDependency("bufferView", t.sparse.values.bufferView))), Promise.all(s).then(function(r) {
      const i = r[0], o = he[t.type], c = Q[t.componentType], l = c.BYTES_PER_ELEMENT, b = l * o, d = t.byteOffset || 0, f = t.bufferView !== void 0 ? n.bufferViews[t.bufferView].byteStride : void 0, x = t.normalized === !0;
      let R, k;
      if (f && f !== b) {
        const h = Math.floor(d / f), g = "InterleavedBuffer:" + t.bufferView + ":" + t.componentType + ":" + h + ":" + t.count;
        let u = e.cache.get(g);
        u || (R = new c(i, h * f, t.count * f / l), u = new la(R, f / l), e.cache.add(g, u)), k = new pa(u, o, d % f / l, x);
      } else
        i === null ? R = new c(t.count * o) : R = new c(i, d, t.count * o), k = new pe(R, o, x);
      if (t.sparse !== void 0) {
        const h = he.SCALAR, g = Q[t.sparse.indices.componentType], u = t.sparse.indices.byteOffset || 0, m = t.sparse.values.byteOffset || 0, E = new g(r[1], u, t.sparse.count * h), F = new c(r[2], m, t.sparse.count * o);
        i !== null && (k = new pe(k.array.slice(), k.itemSize, k.normalized)), k.normalized = !1;
        for (let A = 0, S = E.length; A < S; A++) {
          const L = E[A];
          if (k.setX(L, F[A * o]), o >= 2 && k.setY(L, F[A * o + 1]), o >= 3 && k.setZ(L, F[A * o + 2]), o >= 4 && k.setW(L, F[A * o + 3]), o >= 5) throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
        }
        k.normalized = x;
      }
      return k;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#textures
   *
   * @private
   * @param {number} textureIndex
   * @return {Promise<?Texture>}
   */
  loadTexture(a) {
    const e = this.json, n = this.options, s = e.textures[a].source, r = e.images[s];
    let i = this.textureLoader;
    if (r.uri) {
      const o = n.manager.getHandler(r.uri);
      o !== null && (i = o);
    }
    return this.loadTextureImage(a, s, i);
  }
  loadTextureImage(a, e, n) {
    const t = this, s = this.json, r = s.textures[a], i = s.images[e], o = (i.uri || i.bufferView) + ":" + r.sampler;
    if (this.textureCache[o])
      return this.textureCache[o];
    const c = this.loadImageSource(e, n).then(function(l) {
      l.flipY = !1, l.name = r.name || i.name || "", l.name === "" && typeof i.uri == "string" && i.uri.startsWith("data:image/") === !1 && (l.name = i.uri);
      const d = (s.samplers || {})[r.sampler] || {};
      return l.magFilter = Ne[d.magFilter] || xe, l.minFilter = Ne[d.minFilter] || Xe, l.wrapS = ze[d.wrapS] || ke, l.wrapT = ze[d.wrapT] || ke, l.generateMipmaps = !l.isCompressedTexture && l.minFilter !== Ye && l.minFilter !== xe, t.associations.set(l, { textures: a }), l;
    }).catch(function() {
      return null;
    });
    return this.textureCache[o] = c, c;
  }
  loadImageSource(a, e) {
    const n = this, t = this.json, s = this.options;
    if (this.sourceCache[a] !== void 0)
      return this.sourceCache[a].then((b) => b.clone());
    const r = t.images[a], i = self.URL || self.webkitURL;
    let o = r.uri || "", c = !1;
    if (r.bufferView !== void 0)
      o = n.getDependency("bufferView", r.bufferView).then(function(b) {
        c = !0;
        const d = new Blob([b], { type: r.mimeType });
        return o = i.createObjectURL(d), o;
      });
    else if (r.uri === void 0)
      throw new Error("THREE.GLTFLoader: Image " + a + " is missing URI and bufferView");
    const l = Promise.resolve(o).then(function(b) {
      return new Promise(function(d, f) {
        let x = d;
        e.isImageBitmapLoader === !0 && (x = function(R) {
          const k = new Me(R);
          k.needsUpdate = !0, d(k);
        }), e.load(ee.resolveURL(b, s.path), x, void 0, f);
      });
    }).then(function(b) {
      return c === !0 && i.revokeObjectURL(o), y(b, r), b.userData.mimeType = r.mimeType || wt(r.uri), b;
    }).catch(function(b) {
      throw console.error("THREE.GLTFLoader: Couldn't load texture", o), b;
    });
    return this.sourceCache[a] = l, l;
  }
  /**
   * Asynchronously assigns a texture to the given material parameters.
   *
   * @private
   * @param {Object} materialParams
   * @param {string} mapName
   * @param {Object} mapDef
   * @param {string} [colorSpace]
   * @return {Promise<Texture>}
   */
  assignTexture(a, e, n, t) {
    const s = this;
    return this.getDependency("texture", n.index).then(function(r) {
      if (!r) return null;
      if (n.texCoord !== void 0 && n.texCoord > 0 && (r = r.clone(), r.channel = n.texCoord), s.extensions[w.KHR_TEXTURE_TRANSFORM]) {
        const i = n.extensions !== void 0 ? n.extensions[w.KHR_TEXTURE_TRANSFORM] : void 0;
        if (i) {
          const o = s.associations.get(r);
          r = s.extensions[w.KHR_TEXTURE_TRANSFORM].extendTexture(r, i), s.associations.set(r, o);
        }
      }
      return t !== void 0 && (r.colorSpace = t), a[e] = r, r;
    });
  }
  /**
   * Assigns final material to a Mesh, Line, or Points instance. The instance
   * already has a material (generated from the glTF material options alone)
   * but reuse of the same glTF material may require multiple threejs materials
   * to accommodate different primitive types, defines, etc. New materials will
   * be created if necessary, and reused from a cache.
   *
   * @private
   * @param {Object3D} mesh Mesh, Line, or Points instance.
   */
  assignFinalMaterial(a) {
    const e = a.geometry;
    let n = a.material;
    const t = e.attributes.tangent === void 0, s = e.attributes.color !== void 0, r = e.attributes.normal === void 0;
    if (a.isPoints) {
      const i = "PointsMaterial:" + n.uuid;
      let o = this.cache.get(i);
      o || (o = new ma(), de.prototype.copy.call(o, n), o.color.copy(n.color), o.map = n.map, o.sizeAttenuation = !1, this.cache.add(i, o)), n = o;
    } else if (a.isLine) {
      const i = "LineBasicMaterial:" + n.uuid;
      let o = this.cache.get(i);
      o || (o = new xa(), de.prototype.copy.call(o, n), o.color.copy(n.color), o.map = n.map, this.cache.add(i, o)), n = o;
    }
    if (t || s || r) {
      let i = "ClonedMaterial:" + n.uuid + ":";
      t && (i += "derivative-tangents:"), s && (i += "vertex-colors:"), r && (i += "flat-shading:");
      let o = this.cache.get(i);
      o || (o = n.clone(), s && (o.vertexColors = !0), r && (o.flatShading = !0), t && (o.normalScale && (o.normalScale.y *= -1), o.clearcoatNormalScale && (o.clearcoatNormalScale.y *= -1)), this.cache.add(i, o), this.associations.set(o, this.associations.get(n))), n = o;
    }
    a.material = n;
  }
  getMaterialType() {
    return oe;
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#materials
   *
   * @private
   * @param {number} materialIndex
   * @return {Promise<Material>}
   */
  loadMaterial(a) {
    const e = this, n = this.json, t = this.extensions, s = n.materials[a];
    let r;
    const i = {}, o = s.extensions || {}, c = [];
    if (o[w.KHR_MATERIALS_UNLIT]) {
      const b = t[w.KHR_MATERIALS_UNLIT];
      r = b.getMaterialType(), c.push(b.extendParams(i, s, e));
    } else {
      const b = s.pbrMetallicRoughness || {};
      if (i.color = new J(1, 1, 1), i.opacity = 1, Array.isArray(b.baseColorFactor)) {
        const d = b.baseColorFactor;
        i.color.setRGB(d[0], d[1], d[2], N), i.opacity = d[3];
      }
      b.baseColorTexture !== void 0 && c.push(e.assignTexture(i, "map", b.baseColorTexture, ae)), i.metalness = b.metallicFactor !== void 0 ? b.metallicFactor : 1, i.roughness = b.roughnessFactor !== void 0 ? b.roughnessFactor : 1, b.metallicRoughnessTexture !== void 0 && (c.push(e.assignTexture(i, "metalnessMap", b.metallicRoughnessTexture)), c.push(e.assignTexture(i, "roughnessMap", b.metallicRoughnessTexture))), r = this._invokeOne(function(d) {
        return d.getMaterialType && d.getMaterialType(a);
      }), c.push(Promise.all(this._invokeAll(function(d) {
        return d.extendMaterialParams && d.extendMaterialParams(a, i);
      })));
    }
    s.doubleSided === !0 && (i.side = Qe);
    const l = s.alphaMode || ge.OPAQUE;
    if (l === ge.BLEND ? (i.transparent = !0, i.depthWrite = !1) : (i.transparent = !1, l === ge.MASK && (i.alphaTest = s.alphaCutoff !== void 0 ? s.alphaCutoff : 0.5)), s.normalTexture !== void 0 && r !== $ && (c.push(e.assignTexture(i, "normalMap", s.normalTexture)), i.normalScale = new Be(1, 1), s.normalTexture.scale !== void 0)) {
      const b = s.normalTexture.scale;
      i.normalScale.set(b, b);
    }
    if (s.occlusionTexture !== void 0 && r !== $ && (c.push(e.assignTexture(i, "aoMap", s.occlusionTexture)), s.occlusionTexture.strength !== void 0 && (i.aoMapIntensity = s.occlusionTexture.strength)), s.emissiveFactor !== void 0 && r !== $) {
      const b = s.emissiveFactor;
      i.emissive = new J().setRGB(b[0], b[1], b[2], N);
    }
    return s.emissiveTexture !== void 0 && r !== $ && c.push(e.assignTexture(i, "emissiveMap", s.emissiveTexture, ae)), Promise.all(c).then(function() {
      const b = new r(i);
      return s.name && (b.name = s.name), y(b, s), e.associations.set(b, { materials: a }), s.extensions && B(t, b, s), b;
    });
  }
  /**
   * When Object3D instances are targeted by animation, they need unique names.
   *
   * @private
   * @param {string} originalName
   * @return {string}
   */
  createUniqueName(a) {
    const e = ka.sanitizeNodeName(a || "");
    return e in this.nodeNamesUsed ? e + "_" + ++this.nodeNamesUsed[e] : (this.nodeNamesUsed[e] = 0, e);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#geometry
   *
   * Creates BufferGeometries from primitives.
   *
   * @private
   * @param {Array<GLTF.Primitive>} primitives
   * @return {Promise<Array<BufferGeometry>>}
   */
  loadGeometries(a) {
    const e = this, n = this.extensions, t = this.primitiveCache;
    function s(i) {
      return n[w.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(i, e).then(function(o) {
        return Ce(o, i, e);
      });
    }
    const r = [];
    for (let i = 0, o = a.length; i < o; i++) {
      const c = a[i], l = Et(c), b = t[l];
      if (b)
        r.push(b.promise);
      else {
        let d;
        c.extensions && c.extensions[w.KHR_DRACO_MESH_COMPRESSION] ? d = s(c) : d = Ce(new Ea(), c, e), t[l] = { primitive: c, promise: d }, r.push(d);
      }
    }
    return Promise.all(r);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#meshes
   *
   * @private
   * @param {number} meshIndex
   * @return {Promise<Group|Mesh|SkinnedMesh|Line|Points>}
   */
  loadMesh(a) {
    const e = this, n = this.json, t = this.extensions, s = n.meshes[a], r = s.primitives, i = [];
    for (let o = 0, c = r.length; o < c; o++) {
      const l = r[o].material === void 0 ? mt(this.cache) : this.getDependency("material", r[o].material);
      i.push(l);
    }
    return i.push(e.loadGeometries(r)), Promise.all(i).then(function(o) {
      const c = o.slice(0, o.length - 1), l = o[o.length - 1], b = [];
      for (let f = 0, x = l.length; f < x; f++) {
        const R = l[f], k = r[f];
        let h;
        const g = c[f];
        if (k.mode === P.TRIANGLES || k.mode === P.TRIANGLE_STRIP || k.mode === P.TRIANGLE_FAN || k.mode === void 0)
          h = s.isSkinnedMesh === !0 ? new wa(R, g) : new H(R, g), h.isSkinnedMesh === !0 && h.normalizeSkinWeights(), k.mode === P.TRIANGLE_STRIP ? h.geometry = Oe(h.geometry, Ie) : k.mode === P.TRIANGLE_FAN && (h.geometry = Oe(h.geometry, me));
        else if (k.mode === P.LINES)
          h = new Ra(R, g);
        else if (k.mode === P.LINE_STRIP)
          h = new ja(R, g);
        else if (k.mode === P.LINE_LOOP)
          h = new Ta(R, g);
        else if (k.mode === P.POINTS)
          h = new Fa(R, g);
        else
          throw new Error("THREE.GLTFLoader: Primitive mode unsupported: " + k.mode);
        Object.keys(h.geometry.morphAttributes).length > 0 && kt(h, s), h.name = e.createUniqueName(s.name || "mesh_" + a), y(h, s), k.extensions && B(t, h, k), e.assignFinalMaterial(h), b.push(h);
      }
      for (let f = 0, x = b.length; f < x; f++)
        e.associations.set(b[f], {
          meshes: a,
          primitives: f
        });
      if (b.length === 1)
        return s.extensions && B(t, b[0], s), b[0];
      const d = new fe();
      s.extensions && B(t, d, s), e.associations.set(d, { meshes: a });
      for (let f = 0, x = b.length; f < x; f++)
        d.add(b[f]);
      return d;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#cameras
   *
   * @private
   * @param {number} cameraIndex
   * @return {Promise<Camera>|undefined}
   */
  loadCamera(a) {
    let e;
    const n = this.json.cameras[a], t = n[n.type];
    if (!t) {
      console.warn("THREE.GLTFLoader: Missing camera parameters.");
      return;
    }
    return n.type === "perspective" ? e = new Aa(ie.radToDeg(t.yfov), t.aspectRatio || 1, t.znear || 1, t.zfar || 2e6) : n.type === "orthographic" && (e = new Ze(-t.xmag, t.xmag, t.ymag, -t.ymag, t.znear, t.zfar)), n.name && (e.name = this.createUniqueName(n.name)), y(e, n), Promise.resolve(e);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#skins
   *
   * @private
   * @param {number} skinIndex
   * @return {Promise<Skeleton>}
   */
  loadSkin(a) {
    const e = this.json.skins[a], n = [];
    for (let t = 0, s = e.joints.length; t < s; t++)
      n.push(this._loadNodeShallow(e.joints[t]));
    return e.inverseBindMatrices !== void 0 ? n.push(this.getDependency("accessor", e.inverseBindMatrices)) : n.push(null), Promise.all(n).then(function(t) {
      const s = t.pop(), r = t, i = [], o = [];
      for (let c = 0, l = r.length; c < l; c++) {
        const b = r[c];
        if (b) {
          i.push(b);
          const d = new re();
          s !== null && d.fromArray(s.array, c * 16), o.push(d);
        } else
          console.warn('THREE.GLTFLoader: Joint "%s" could not be found.', e.joints[c]);
      }
      return new va(i, o);
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#animations
   *
   * @private
   * @param {number} animationIndex
   * @return {Promise<AnimationClip>}
   */
  loadAnimation(a) {
    const e = this.json, n = this, t = e.animations[a], s = t.name ? t.name : "animation_" + a, r = [], i = [], o = [], c = [], l = [];
    for (let b = 0, d = t.channels.length; b < d; b++) {
      const f = t.channels[b], x = t.samplers[f.sampler], R = f.target, k = R.node, h = t.parameters !== void 0 ? t.parameters[x.input] : x.input, g = t.parameters !== void 0 ? t.parameters[x.output] : x.output;
      R.node !== void 0 && (r.push(this.getDependency("node", k)), i.push(this.getDependency("accessor", h)), o.push(this.getDependency("accessor", g)), c.push(x), l.push(R));
    }
    return Promise.all([
      Promise.all(r),
      Promise.all(i),
      Promise.all(o),
      Promise.all(c),
      Promise.all(l)
    ]).then(function(b) {
      const d = b[0], f = b[1], x = b[2], R = b[3], k = b[4], h = [];
      for (let u = 0, m = d.length; u < m; u++) {
        const E = d[u], F = f[u], A = x[u], S = R[u], L = k[u];
        if (E === void 0) continue;
        E.updateMatrix && E.updateMatrix();
        const D = n._createAnimationTracks(E, F, A, S, L);
        if (D)
          for (let M = 0; M < D.length; M++)
            h.push(D[M]);
      }
      const g = new Da(s, void 0, h);
      return y(g, t), g;
    });
  }
  createNodeMesh(a) {
    const e = this.json, n = this, t = e.nodes[a];
    return t.mesh === void 0 ? null : n.getDependency("mesh", t.mesh).then(function(s) {
      const r = n._getNodeRef(n.meshCache, t.mesh, s);
      return t.weights !== void 0 && r.traverse(function(i) {
        if (i.isMesh)
          for (let o = 0, c = t.weights.length; o < c; o++)
            i.morphTargetInfluences[o] = t.weights[o];
      }), r;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#nodes-and-hierarchy
   *
   * @private
   * @param {number} nodeIndex
   * @return {Promise<Object3D>}
   */
  loadNode(a) {
    const e = this.json, n = this, t = e.nodes[a], s = n._loadNodeShallow(a), r = [], i = t.children || [];
    for (let c = 0, l = i.length; c < l; c++)
      r.push(n.getDependency("node", i[c]));
    const o = t.skin === void 0 ? Promise.resolve(null) : n.getDependency("skin", t.skin);
    return Promise.all([
      s,
      Promise.all(r),
      o
    ]).then(function(c) {
      const l = c[0], b = c[1], d = c[2];
      d !== null && l.traverse(function(f) {
        f.isSkinnedMesh && f.bind(d, Rt);
      });
      for (let f = 0, x = b.length; f < x; f++)
        l.add(b[f]);
      if (l.userData.pivot !== void 0 && b.length > 0) {
        const f = l.userData.pivot, x = b[0];
        l.pivot = new O().fromArray(f), l.position.x -= f[0], l.position.y -= f[1], l.position.z -= f[2], x.position.set(0, 0, 0), delete l.userData.pivot;
      }
      return l;
    });
  }
  // ._loadNodeShallow() parses a single node.
  // skin and child nodes are created and added in .loadNode() (no '_' prefix).
  _loadNodeShallow(a) {
    const e = this.json, n = this.extensions, t = this;
    if (this.nodeCache[a] !== void 0)
      return this.nodeCache[a];
    const s = e.nodes[a], r = s.name ? t.createUniqueName(s.name) : "", i = [], o = t._invokeOne(function(c) {
      return c.createNodeMesh && c.createNodeMesh(a);
    });
    return o && i.push(o), s.camera !== void 0 && i.push(t.getDependency("camera", s.camera).then(function(c) {
      return t._getNodeRef(t.cameraCache, s.camera, c);
    })), t._invokeAll(function(c) {
      return c.createNodeAttachment && c.createNodeAttachment(a);
    }).forEach(function(c) {
      i.push(c);
    }), this.nodeCache[a] = Promise.all(i).then(function(c) {
      let l;
      if (s.isBone === !0 ? l = new Sa() : c.length > 1 ? l = new fe() : c.length === 1 ? l = c[0] : l = new je(), l !== c[0])
        for (let b = 0, d = c.length; b < d; b++)
          l.add(c[b]);
      if (s.name && (l.userData.name = s.name, l.name = r), y(l, s), s.extensions && B(n, l, s), s.matrix !== void 0) {
        const b = new re();
        b.fromArray(s.matrix), l.applyMatrix4(b);
      } else
        s.translation !== void 0 && l.position.fromArray(s.translation), s.rotation !== void 0 && l.quaternion.fromArray(s.rotation), s.scale !== void 0 && l.scale.fromArray(s.scale);
      if (!t.associations.has(l))
        t.associations.set(l, {});
      else if (s.mesh !== void 0 && t.meshCache.refs[s.mesh] > 1) {
        const b = t.associations.get(l);
        t.associations.set(l, { ...b });
      }
      return t.associations.get(l).nodes = a, l;
    }), this.nodeCache[a];
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#scenes
   *
   * @private
   * @param {number} sceneIndex
   * @return {Promise<Group>}
   */
  loadScene(a) {
    const e = this.extensions, n = this.json.scenes[a], t = this, s = new fe();
    n.name && (s.name = t.createUniqueName(n.name)), y(s, n), n.extensions && B(e, s, n);
    const r = n.nodes || [], i = [];
    for (let o = 0, c = r.length; o < c; o++)
      i.push(t.getDependency("node", r[o]));
    return Promise.all(i).then(function(o) {
      for (let l = 0, b = o.length; l < b; l++) {
        const d = o[l];
        d.parent !== null ? s.add(Ua(d)) : s.add(d);
      }
      const c = (l) => {
        const b = /* @__PURE__ */ new Map();
        for (const [d, f] of t.associations)
          (d instanceof de || d instanceof Me) && b.set(d, f);
        return l.traverse((d) => {
          const f = t.associations.get(d);
          f != null && b.set(d, f);
        }), b;
      };
      return t.associations = c(s), s;
    });
  }
  _createAnimationTracks(a, e, n, t, s) {
    const r = [], i = a.name ? a.name : a.uuid, o = [];
    C[s.path] === C.weights ? a.traverse(function(d) {
      d.morphTargetInfluences && o.push(d.name ? d.name : d.uuid);
    }) : o.push(i);
    let c;
    switch (C[s.path]) {
      case C.weights:
        c = Pe;
        break;
      case C.rotation:
        c = Ke;
        break;
      case C.translation:
      case C.scale:
        c = qe;
        break;
      default:
        switch (n.itemSize) {
          case 1:
            c = Pe;
            break;
          case 2:
          case 3:
          default:
            c = qe;
            break;
        }
        break;
    }
    const l = t.interpolation !== void 0 ? ut[t.interpolation] : $e, b = this._getArrayFromAccessor(n);
    for (let d = 0, f = o.length; d < f; d++) {
      const x = new c(
        o[d] + "." + C[s.path],
        e.array,
        b,
        l
      );
      t.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(x), r.push(x);
    }
    return r;
  }
  _getArrayFromAccessor(a) {
    let e = a.array;
    if (a.normalized) {
      const n = we(e.constructor), t = new Float32Array(e.length);
      for (let s = 0, r = e.length; s < r; s++)
        t[s] = e[s] * n;
      e = t;
    }
    return e;
  }
  _createCubicSplineTrackInterpolant(a) {
    a.createInterpolant = function(n) {
      const t = this instanceof Ke ? gt : na;
      return new t(this.times, this.values, this.getValueSize() / 3, n);
    }, a.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0;
  }
}
function Tt(p, a, e) {
  const n = a.attributes, t = new Pa();
  if (n.POSITION !== void 0) {
    const i = e.json.accessors[n.POSITION], o = i.min, c = i.max;
    if (o !== void 0 && c !== void 0) {
      if (t.set(
        new O(o[0], o[1], o[2]),
        new O(c[0], c[1], c[2])
      ), i.normalized) {
        const l = we(Q[i.componentType]);
        t.min.multiplyScalar(l), t.max.multiplyScalar(l);
      }
    } else {
      console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      return;
    }
  } else
    return;
  const s = a.targets;
  if (s !== void 0) {
    const i = new O(), o = new O();
    for (let c = 0, l = s.length; c < l; c++) {
      const b = s[c];
      if (b.POSITION !== void 0) {
        const d = e.json.accessors[b.POSITION], f = d.min, x = d.max;
        if (f !== void 0 && x !== void 0) {
          if (o.setX(Math.max(Math.abs(f[0]), Math.abs(x[0]))), o.setY(Math.max(Math.abs(f[1]), Math.abs(x[1]))), o.setZ(Math.max(Math.abs(f[2]), Math.abs(x[2]))), d.normalized) {
            const R = we(Q[d.componentType]);
            o.multiplyScalar(R);
          }
          i.max(o);
        } else
          console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      }
    }
    t.expandByVector(i);
  }
  p.boundingBox = t;
  const r = new Ka();
  t.getCenter(r.center), r.radius = t.min.distanceTo(t.max) / 2, p.boundingSphere = r;
}
function Ce(p, a, e) {
  const n = a.attributes, t = [];
  function s(r, i) {
    return e.getDependency("accessor", r).then(function(o) {
      p.setAttribute(i, o);
    });
  }
  for (const r in n) {
    const i = Ee[r] || r.toLowerCase();
    i in p.attributes || t.push(s(n[r], i));
  }
  if (a.indices !== void 0 && !p.index) {
    const r = e.getDependency("accessor", a.indices).then(function(i) {
      p.setIndex(i);
    });
    t.push(r);
  }
  return ye.workingColorSpace !== N && "COLOR_0" in n && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ye.workingColorSpace}" not supported.`), y(p, a), Tt(p, a, e), Promise.all(t).then(function() {
    return a.targets !== void 0 ? xt(p, a.targets, e) : p;
  });
}
var Ft = (function() {
  var p = "b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuec:W:Odkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;lZkdbk;jYi5ud9:du8Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCabaOad2fhXaAcethQaxaDfhiaOaeaoaeao6E9RhLalcl4cifcd4hKazcj;cbfaAfhYcbh8AazcjdfhEaHh3incbhodnawTmbaxa8Acd4fRbbhokaocFeGh5cbh8Eazcj;cbfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcj;cbfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcj;cbfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaK6mva8FaKfhidnaCTmbaPai9RcK6mbaocdtc:q1jjbfcj1jjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bbarcwf9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfag9c8F1:NghcKtc8F91aicdfa8J9c8N1:Nfg8KRbbG86bbarcVfcba8KahcjeGcr4fghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fag9c8F1:NgicKtc8F91aha8J9c8N1:NfghRbbG86bbarc96fcbahaicjeGcr4fgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbb83bbarcwfaicwf8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasa8Acd4fRbbgociGPlbedrbkaATmdaza8Afh8Fazcj;cbfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeaza8Afhaazcj;cbfhhcbhoceh8EaYh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaLaocefgofmbka8FaQfh8FcdhoaacdfhaahaQfhha8EceGhlcbh8EalmbxdkkaATmbcbaocl49Rh8Eaza8AfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaYhainazcj;cbfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E93aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3a8Aclfg8Aad6mbkaXazcjdfaAad2z:jjjjb8AazazcjdfaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaok:XseHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:kjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhldnaeTmbcmcsaDceSEhkcbhxcbhmcbhrcbhicbhoindnalaq9nmbc9:hoxikdndnawRbbgDc;Ve0mbavc;abfaoaDcu7gPcl4fcsGcitfgsydlhzasydbhHdndnaDcsGgsak9pmbavaiaPfcsGcdtfydbaxasEhDaxasTgOfhxxekdndnascsSmbcehOasc987asamffcefhDxekalcefhDal8SbbgscFeGhPdndnascu9mmbaDhlxekalcvfhlaPcFbGhPcrhsdninaD8SbbgOcFbGastaPVhPaOcu9kmeaDcefhDascrfgsc8J9hmbxdkkaDcefhlkcehOaPce4cbaPceG9R7amfhDkaDhmkavc;abfaocitfgsaDBdbasazBdlavaicdtfaDBdbavc;abfaocefcsGcitfgsaHBdbasaDBdlaocdfhoaOaifhidnadcd9hmbabarcetfgsaH87ebasclfaD87ebascdfaz87ebxdkabarcdtfgsaHBdbascwfaDBdbasclfazBdbxekdnaDcpe0mbaxcefgOavaiaqaDcsGfRbbgscl49RcsGcdtfydbascz6gPEhDavaias9RcsGcdtfydbaOaPfgzascsGgOEhsaOThOdndnadcd9hmbabarcetfgHax87ebaHclfas87ebaHcdfaD87ebxekabarcdtfgHaxBdbaHcwfasBdbaHclfaDBdbkavaicdtfaxBdbavc;abfaocitfgHaDBdbaHaxBdlavaicefgicsGcdtfaDBdbavc;abfaocefcsGcitfgHasBdbaHaDBdlavaiaPfgicsGcdtfasBdbavc;abfaocdfcsGcitfgDaxBdbaDasBdlaocifhoaiaOfhiazaOfhxxekaxcbalRbbgHEgAaDc;:eSgDfhzaHcsGhCaHcl4hXdndnaHcs0mbazcefhOxekazhOavaiaX9RcsGcdtfydbhzkdndnaCmbaOcefhxxekaOhxavaiaH9RcsGcdtfydbhOkdndnaDTmbalcefhDxekalcdfhDal8SbegPcFeGhsdnaPcu9kmbalcofhAascFbGhscrhldninaD8SbbgPcFbGaltasVhsaPcu9kmeaDcefhDalcrfglc8J9hmbkaAhDxekaDcefhDkasce4cbasceG9R7amfgmhAkdndnaXcsSmbaDhsxekaDcefhsaD8SbbglcFeGhPdnalcu9kmbaDcvfhzaPcFbGhPcrhldninas8SbbgDcFbGaltaPVhPaDcu9kmeascefhsalcrfglc8J9hmbkazhsxekascefhskaPce4cbaPceG9R7amfgmhzkdndnaCcsSmbashlxekascefhlas8SbbgDcFeGhPdnaDcu9kmbascvfhOaPcFbGhPcrhDdninal8SbbgscFbGaDtaPVhPascu9kmealcefhlaDcrfgDc8J9hmbkaOhlxekalcefhlkaPce4cbaPceG9R7amfgmhOkdndnadcd9hmbabarcetfgDaA87ebaDclfaO87ebaDcdfaz87ebxekabarcdtfgDaABdbaDcwfaOBdbaDclfazBdbkavc;abfaocitfgDazBdbaDaABdlavaicdtfaABdbavc;abfaocefcsGcitfgDaOBdbaDazBdlavaicefgicsGcdtfazBdbavc;abfaocdfcsGcitfgDaABdbaDaOBdlavaiaHcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhiaocifhokawcefhwaocsGhoaicsGhiarcifgrae6mbkkcbc99alaqSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnaecvfal9nmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk::ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxabaiarcefciGfcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGfgkcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkabaiarcufciGfcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkabakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K1jjbgeabcifc98GfgbBd:K1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;teeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiaeydlBdlaiaeydwBdwaiaeydxBdxaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk:3eedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdxaialBdwaialBdlaialBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk81dbcjwk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:Kwkl8WNbb", a = "b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuec:q:6dkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:Ctklbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk:183lYud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxavaialfgmar9Rgoad;8qbbcj;abad9Uc;WFbGcjdadca0EhPdndndnadTmbaoadfhscbhzinaeaz9nmdamax9RaD6miabazad2fhHaxaDfhOaPaeaz9RazaPfae6EgAcsfgocl4cifcd4hCavcj;cbfaoc9WGgXcetfhQavcj;cbfaXci2fhLavcj;cbfaXfhKcbhYaoc;ab6h8AincbhodnawTmbaxaYcd4fRbbhokaocFeGhEcbh3avcj;cbfh5indndndndnaEa3cet4ciGgoc9:fPdebdkamaO9RaX6mwavcj;cbfa3aX2faOaX;8qbbaOaAfhOxdkavcj;cbfa3aX2fcbaX;8kbxekamaO9RaC6moaoclVcbawEhraOaCfhocbhidna8Ambamao9Rc;Gb6mbcbhlina5alfhidndndndndndnaOalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLg8Ecdp:mea8EpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9og8Fpxiiiiiiiiiiiiiiiip8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaaaoclffahc:q:yjjbfRbbfhoxikaiaopbbwaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9og8Fpxssssssssssssssssp8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaaaocwffahc:q:yjjbfRbbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbgacitc:q1jjbfpbibaac:q:yjjbfRbbgapsaoRbeghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPpklbaaaocdffahc:q:yjjbfRbbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLg8Ecdp:mea8EpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9og8Fpxiiiiiiiiiiiiiiiip8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaaaoclffahc:q:yjjbfRbbfhoxikaiczfaopbbwaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9og8Fpxssssssssssssssssp8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaaaocwffahc:q:yjjbfRbbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbgacitc:q1jjbfpbibaac:q:yjjbfRbbgapsaoRbeghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPpklbaaaocdffahc:q:yjjbfRbbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLg8Ecdp:mea8EpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9og8Fpxiiiiiiiiiiiiiiiip8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaaaoclffahc:q:yjjbfRbbfhoxikaicafaopbbwaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9og8Fpxssssssssssssssssp8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaaaocwffahc:q:yjjbfRbbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbgacitc:q1jjbfpbibaac:q:yjjbfRbbgapsaoRbeghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPpklbaaaocdffahc:q:yjjbfRbbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLg8Ecdp:mea8EpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9og8Fpxiiiiiiiiiiiiiiiip8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngicitc:q1jjbfpbibaic:q:yjjbfRbbgipsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaiaoclffaqc:q:yjjbfRbbfhoxikaic8Wfaopbbwaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9og8Fpxssssssssssssssssp8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngicitc:q1jjbfpbibaic:q:yjjbfRbbgipsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spklbaiaocwffaqc:q:yjjbfRbbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitc:q1jjbfpbibaic:q:yjjbfRbbgipsaoRbegqcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqc:q:yjjbfRbbfhokalc;abfhialcjefaX0meaihlamao9Rc;Fb0mbkkdnaiaX9pmbaici4hlinamao9RcK6mwa5aifhqdndndndndndnaOaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLg8Ecdp:mea8EpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9og8Fpxiiiiiiiiiiiiiiiip8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spkbbaaaoclffahc:q:yjjbfRbbfhoxikaqaopbbwaopbbbg8Eclp:mea8EpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9og8Fpxssssssssssssssssp8Jg8Ep5b9cjF;8;4;W;G;ab9:9cU1:Ngacitc:q1jjbfpbibaac:q:yjjbfRbbgapsa8Ep5e9cjF;8;4;W;G;ab9:9cU1:Nghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPa8Fa8Ep9spkbbaaaocwffahc:q:yjjbfRbbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbgacitc:q1jjbfpbibaac:q:yjjbfRbbgapsaoRbeghcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPpkbbaaaocdffahc:q:yjjbfRbbfhokalcdfhlaiczfgiaX6mbkkaohOaoTmoka5aXfh5a3cefg3cl9hmbkdndndndnawTmbasaYcd4fRbbglciGPlbedwbkaXTmdavcjdfaYfhlavaYfpbdbhgcbhoinalavcj;cbfaofpblbg8JaKaofpblbg8KpmbzeHdOiAlCvXoQrLg8LaQaofpblbg8MaLaofpblbg8NpmbzeHdOiAlCvXoQrLgypmbezHdiOAlvCXorQLg8Ecep9Ta8Epxeeeeeeeeeeeeeeeeg8Fp9op9Hp9rg8Eagp9Uggp9Abbbaladfglaga8Ea8Epmlvorlvorlvorlvorp9Uggp9Abbbaladfglaga8Ea8EpmwDqkwDqkwDqkwDqkp9Uggp9Abbbaladfglaga8Ea8EpmxmPsxmPsxmPsxmPsp9Uggp9Abbbaladfglaga8LaypmwDKYqk8AExm35Ps8E8Fg8Ecep9Ta8Ea8Fp9op9Hp9rg8Ep9Uggp9Abbbaladfglaga8Ea8Epmlvorlvorlvorlvorp9Uggp9Abbbaladfglaga8Ea8EpmwDqkwDqkwDqkwDqkp9Uggp9Abbbaladfglaga8Ea8EpmxmPsxmPsxmPsxmPsp9Uggp9Abbbaladfglaga8Ja8KpmwKDYq8AkEx3m5P8Es8Fg8Ja8Ma8NpmwKDYq8AkEx3m5P8Es8Fg8KpmbezHdiOAlvCXorQLg8Ecep9Ta8Ea8Fp9op9Hp9rg8Ep9Uggp9Abbbaladfglaga8Ea8Epmlvorlvorlvorlvorp9Uggp9Abbbaladfglaga8Ea8EpmwDqkwDqkwDqkwDqkp9Uggp9Abbbaladfglaga8Ea8EpmxmPsxmPsxmPsxmPsp9Uggp9Abbbaladfglaga8Ja8KpmwDKYqk8AExm35Ps8E8Fg8Ecep9Ta8Ea8Fp9op9Hp9rg8Ep9Ug8Fp9Abbbaladfgla8Fa8Ea8Epmlvorlvorlvorlvorp9Ug8Fp9Abbbaladfgla8Fa8Ea8EpmwDqkwDqkwDqkwDqkp9Ug8Fp9Abbbaladfgla8Fa8Ea8EpmxmPsxmPsxmPsxmPsp9Uggp9AbbbaladfhlaoczfgoaX6mbxikkaXTmeavcjdfaYfhlavaYfpbdbhgcbhoinalavcj;cbfaofpblbg8JaKaofpblbg8KpmbzeHdOiAlCvXoQrLg8LaQaofpblbg8MaLaofpblbg8NpmbzeHdOiAlCvXoQrLgypmbezHdiOAlvCXorQLg8Ecep:nea8Epxebebebebebebebebg8Fp9op:bep9rg8Eagp:oeggp9Abbbaladfglaga8Ea8Epmlvorlvorlvorlvorp:oeggp9Abbbaladfglaga8Ea8EpmwDqkwDqkwDqkwDqkp:oeggp9Abbbaladfglaga8Ea8EpmxmPsxmPsxmPsxmPsp:oeggp9Abbbaladfglaga8LaypmwDKYqk8AExm35Ps8E8Fg8Ecep:nea8Ea8Fp9op:bep9rg8Ep:oeggp9Abbbaladfglaga8Ea8Epmlvorlvorlvorlvorp:oeggp9Abbbaladfglaga8Ea8EpmwDqkwDqkwDqkwDqkp:oeggp9Abbbaladfglaga8Ea8EpmxmPsxmPsxmPsxmPsp:oeggp9Abbbaladfglaga8Ja8KpmwKDYq8AkEx3m5P8Es8Fg8Ja8Ma8NpmwKDYq8AkEx3m5P8Es8Fg8KpmbezHdiOAlvCXorQLg8Ecep:nea8Ea8Fp9op:bep9rg8Ep:oeggp9Abbbaladfglaga8Ea8Epmlvorlvorlvorlvorp:oeggp9Abbbaladfglaga8Ea8EpmwDqkwDqkwDqkwDqkp:oeggp9Abbbaladfglaga8Ea8EpmxmPsxmPsxmPsxmPsp:oeggp9Abbbaladfglaga8Ja8KpmwDKYqk8AExm35Ps8E8Fg8Ecep:nea8Ea8Fp9op:bep9rg8Ep:oeg8Fp9Abbbaladfgla8Fa8Ea8Epmlvorlvorlvorlvorp:oeg8Fp9Abbbaladfgla8Fa8Ea8EpmwDqkwDqkwDqkwDqkp:oeg8Fp9Abbbaladfgla8Fa8Ea8EpmxmPsxmPsxmPsxmPsp:oeggp9AbbbaladfhlaoczfgoaX6mbxdkkaXTmbcbhocbalcl4gl9Rc8FGhiavcjdfaYfhravaYfpbdbh8Finaravcj;cbfaofpblbggaKaofpblbg8JpmbzeHdOiAlCvXoQrLg8KaQaofpblbg8LaLaofpblbg8MpmbzeHdOiAlCvXoQrLg8NpmbezHdiOAlvCXorQLg8Eaip:Rea8Ealp:Sep9qg8Ea8Fp9rg8Fp9Abbbaradfgra8Fa8Ea8Epmlvorlvorlvorlvorp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmwDqkwDqkwDqkwDqkp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmxmPsxmPsxmPsxmPsp9rg8Fp9Abbbaradfgra8Fa8Ka8NpmwDKYqk8AExm35Ps8E8Fg8Eaip:Rea8Ealp:Sep9qg8Ep9rg8Fp9Abbbaradfgra8Fa8Ea8Epmlvorlvorlvorlvorp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmwDqkwDqkwDqkwDqkp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmxmPsxmPsxmPsxmPsp9rg8Fp9Abbbaradfgra8Faga8JpmwKDYq8AkEx3m5P8Es8Fgga8La8MpmwKDYq8AkEx3m5P8Es8Fg8JpmbezHdiOAlvCXorQLg8Eaip:Rea8Ealp:Sep9qg8Ep9rg8Fp9Abbbaradfgra8Fa8Ea8Epmlvorlvorlvorlvorp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmwDqkwDqkwDqkwDqkp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmxmPsxmPsxmPsxmPsp9rg8Fp9Abbbaradfgra8Faga8JpmwDKYqk8AExm35Ps8E8Fg8Eaip:Rea8Ealp:Sep9qg8Ep9rg8Fp9Abbbaradfgra8Fa8Ea8Epmlvorlvorlvorlvorp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmwDqkwDqkwDqkwDqkp9rg8Fp9Abbbaradfgra8Fa8Ea8EpmxmPsxmPsxmPsxmPsp9rg8Fp9AbbbaradfhraoczfgoaX6mbkkaYclfgYad6mbkaHavcjdfaAad2;8qbbavavcjdfaAcufad2fad;8qbbaAazfhzc9:hoaOhxaOmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdaPaeao9RaoaPfae6Eaofgoae6mbkaial9Rhxkcbc99amax9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbk:TseHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhldnaeTmbcmcsaDceSEhkcbhxcbhmcbhrcbhicbhoindnalaq9nmbc9:hoxikdndnawRbbgDc;Ve0mbavc;abfaoaDcu7gPcl4fcsGcitfgsydlhzasydbhHdndnaDcsGgsak9pmbavaiaPfcsGcdtfydbaxasEhDaxasTgOfhxxekdndnascsSmbcehOasc987asamffcefhDxekalcefhDal8SbbgscFeGhPdndnascu9mmbaDhlxekalcvfhlaPcFbGhPcrhsdninaD8SbbgOcFbGastaPVhPaOcu9kmeaDcefhDascrfgsc8J9hmbxdkkaDcefhlkcehOaPce4cbaPceG9R7amfhDkaDhmkavc;abfaocitfgsaDBdbasazBdlavaicdtfaDBdbavc;abfaocefcsGcitfgsaHBdbasaDBdlaocdfhoaOaifhidnadcd9hmbabarcetfgsaH87ebasclfaD87ebascdfaz87ebxdkabarcdtfgsaHBdbascwfaDBdbasclfazBdbxekdnaDcpe0mbaxcefgOavaiaqaDcsGfRbbgscl49RcsGcdtfydbascz6gPEhDavaias9RcsGcdtfydbaOaPfgzascsGgOEhsaOThOdndnadcd9hmbabarcetfgHax87ebaHclfas87ebaHcdfaD87ebxekabarcdtfgHaxBdbaHcwfasBdbaHclfaDBdbkavaicdtfaxBdbavc;abfaocitfgHaDBdbaHaxBdlavaicefgicsGcdtfaDBdbavc;abfaocefcsGcitfgHasBdbaHaDBdlavaiaPfgicsGcdtfasBdbavc;abfaocdfcsGcitfgDaxBdbaDasBdlaocifhoaiaOfhiazaOfhxxekaxcbalRbbgHEgAaDc;:eSgDfhzaHcsGhCaHcl4hXdndnaHcs0mbazcefhOxekazhOavaiaX9RcsGcdtfydbhzkdndnaCmbaOcefhxxekaOhxavaiaH9RcsGcdtfydbhOkdndnaDTmbalcefhDxekalcdfhDal8SbegPcFeGhsdnaPcu9kmbalcofhAascFbGhscrhldninaD8SbbgPcFbGaltasVhsaPcu9kmeaDcefhDalcrfglc8J9hmbkaAhDxekaDcefhDkasce4cbasceG9R7amfgmhAkdndnaXcsSmbaDhsxekaDcefhsaD8SbbglcFeGhPdnalcu9kmbaDcvfhzaPcFbGhPcrhldninas8SbbgDcFbGaltaPVhPaDcu9kmeascefhsalcrfglc8J9hmbkazhsxekascefhskaPce4cbaPceG9R7amfgmhzkdndnaCcsSmbashlxekascefhlas8SbbgDcFeGhPdnaDcu9kmbascvfhOaPcFbGhPcrhDdninal8SbbgscFbGaDtaPVhPascu9kmealcefhlaDcrfgDc8J9hmbkaOhlxekalcefhlkaPce4cbaPceG9R7amfgmhOkdndnadcd9hmbabarcetfgDaA87ebaDclfaO87ebaDcdfaz87ebxekabarcdtfgDaABdbaDcwfaOBdbaDclfazBdbkavc;abfaocitfgDazBdbaDaABdlavaicdtfaABdbavc;abfaocefcsGcitfgDaOBdbaDazBdlavaicefgicsGcdtfazBdbavc;abfaocdfcsGcitfgDaABdbaDaOBdlavaiaHcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhiaocifhokawcefhwaocsGhoaicsGhiarcifgrae6mbkkcbc99alaqSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnaecvfal9nmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:2Pliur97eue978Jjjjjbc8W9Rhiaec98Ghldndnadcl9hmbdnalTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalaeSmeaipxbbbbbbbbbbbbbbbbgqpklbaiabalcdtfgdaeciGglcdtgv;8qbbdnalTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDaqp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkadaiav;8qbbskaipxFubbFubbFubbFubbgxpklbdnalTmbcbhvabhdinadczfgmampbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraipblbaDaopmlvorxmPsCXQL358E8Fp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgPp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;MeawaqawaPp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oaoarpmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgval6mbkkalaeSmbaiczfpxbbbbbbbbbbbbbbbbgopklbaiaopklbaiabalcitfgdaeciGglcitgv;8qbbaiaxpkladnalTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraipblaaDaopmlvorxmPsCXQL358E8Fp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgPp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;MeawaqawaPp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oaoarpmbezHdiOAlvCXorQLp9qpklbkadaiav;8qbbkk:Iwllue97euo978Jjjjjbca9Rhidnaec98GglTmbcbhvabhoinaocKfpx:ji:1S:ji:1S:ji:1S:ji:1SaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkpxibbbibbbibbbibbbp9qgxp;6ep;Negmaxaxp:1ep;7egxaxp;KearaDpmbediwDqkzHOAKY8AEgxczp:Reczp:Sep;6egrarp;Meaxczp:Sep;6egDaDp;Meaqczp:Reczp:Sep;6egqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gxp;KepxFFbbFFbbFFbbFFbbgPp9oamaDp;Meaxp;Keczp:Rep9qgDamarp;Meaxp;KeaPp9oamaqp;Meaxp;Keczp:Rep9qgxpmwDKYqk8AExm35Ps8E8Fgrp5eakclp:RegmpEi:T:j83ibawarp5bampEd:T:j83ibaocwfaDaxpmbezHdiOAlvCXorQLgxp5eampEe:T:j83ibaoaxp5bampEb:T:j83ibaocafhoavclfgval6mbkkdnalaeSmbaiczfpxbbbbbbbbbbbbbbbbgmpklbaiampklbaiabalcitfgoaeciGgvcitgw;8qbbdnavTmbaipx:ji:1S:ji:1S:ji:1S:ji:1SaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkpxibbbibbbibbbibbbp9qgxp;6ep;Negmaxaxp:1ep;7egxaxp;KearaDpmbediwDqkzHOAKY8AEgxczp:Reczp:Sep;6egrarp;Meaxczp:Sep;6egDaDp;Meaqczp:Reczp:Sep;6egqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gxp;KepxFFbbFFbbFFbbFFbbgPp9oamaDp;Meaxp;Keczp:Rep9qgDamarp;Meaxp;KeaPp9oamaqp;Meaxp;Keczp:Rep9qgxpmwDKYqk8AExm35Ps8E8Fgrp5eakclp:RegmpEi:T:j83iKaiarp5bampEd:T:j83izaiaDaxpmbezHdiOAlvCXorQLgxp5eampEe:T:j83iwaiaxp5bampEb:T:j83ibkaoaiaw;8qbbkk;uddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbheabhdinadadpbbbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbadczfhdaeclfgeav6mbkkdnavalSmbaic8WfpxbbbbbbbbbbbbbbbbgopklbaicafaopklbaiczfaopklbaiaopklbaiabavcdtfgdalciGgecdtgv;8qbbdnaeTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepklbkadaiav;8qbbkk:CPvdue97euw97eu8Jjjjjbc8W9Rhiaec98Ghldndnadcl9hmbaipxbbbbbbbbbbbbbbbbgvpklbdnalTmbcbhoabhdinadpbbbhradpxbbuJbbuJbbuJbbuJaipblbarcKp:Tep9qgwcep:Seawp9qgDcdp:SeaDp9qgDclp:SeaDp9qgqp;6ep;NegDarcwp:RecKp:SegkarpxFbbbFbbbFbbbFbbbgxp9ogmp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gPp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oaDamakp:Xearczp:RecKp:Segrp:Uep;6ep;MeaPp;Keaxp9op9qaDamakarp:Uep:Xep;6ep;MeaPp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qaDaqawcep:Rep9oawpxebbbebbbebbbebbbp9op9qp;6ep;MeaPp;KecKp:Rep9qpkbbadczfhdaoclfgoal6mbkkalaeSmeaiavpklaaicafabalcdtfgdaeciGglcdtgo;8qbbaiavpklbdnalTmbaipblahraipxbbuJbbuJbbuJbbuJaipblbarcKp:Tep9qgwcep:Seawp9qgDcdp:SeaDp9qgDclp:SeaDp9qgqp;6ep;NegDarcwp:RecKp:SegkarpxFbbbFbbbFbbbFbbbgxp9ogmp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gPp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oaDamakp:Xearczp:RecKp:Segrp:Uep;6ep;MeaPp;Keaxp9op9qaDamakarp:Uep:Xep;6ep;MeaPp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qaDaqawcep:Rep9oawpxebbbebbbebbbebbbp9op9qp;6ep;MeaPp;KecKp:Rep9qpklakadaicafao;8qbbskaipxbbbbbbbbbbbbbbbbgvpklbdnalTmbcbhoabhdinadczfgspxbFu9hbFu9hbFu9hbFu9hadpbbbgDaspbbbgPpmlvorxmPsCXQL358E8Fgmczp:Teaipblbp9qgrcep:Searp9qgwcdp:Seawp9qgwclp:Seawp9qgwcwp:Seawp9qgqp;6ep;NegwaDaPpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbgPp9ogkaDczp:Segxp:Ueamczp:Reczp:Segmp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gDp;KeaPp9oawakaxamp:Uep:Xep;6ep;MeaDp;Keczp:Rep9qgxawaqarcep:Rep9oarpxebbbebbbebbbebbbp9op9qp;6ep;MeaDp;Keczp:Reawamakp:Uep;6ep;MeaDp;KeaPp9op9qgrpmwDKYqk8AExm35Ps8E8FpkbbadaxarpmbezHdiOAlvCXorQLpkbbadcafhdaoclfgoal6mbkkalaeSmbaiczfpxbbbbbbbbbbbbbbbbgrpklbaiarpklbaiabalcitfgdaeciGglcitgo;8qbbaiavpkladnalTmbaipxbFu9hbFu9hbFu9hbFu9haipblbgDaipblzgPpmlvorxmPsCXQL358E8Fgmczp:Teaipblap9qgrcep:Searp9qgwcdp:Seawp9qgwclp:Seawp9qgwcwp:Seawp9qgqp;6ep;NegwaDaPpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbgPp9ogkaDczp:Segxp:Ueamczp:Reczp:Segmp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gDp;KeaPp9oawakaxamp:Uep:Xep;6ep;MeaDp;Keczp:Rep9qgxawaqarcep:Rep9oarpxebbbebbbebbbebbbp9op9qp;6ep;MeaDp;Keczp:Reawamakp:Uep;6ep;MeaDp;KeaPp9op9qgrpmwDKYqk8AExm35Ps8E8FpklzaiaxarpmbezHdiOAlvCXorQLpklbkadaiao;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz:Dbb", e = new Uint8Array([
    0,
    97,
    115,
    109,
    1,
    0,
    0,
    0,
    1,
    4,
    1,
    96,
    0,
    0,
    3,
    3,
    2,
    0,
    0,
    5,
    3,
    1,
    0,
    1,
    12,
    1,
    0,
    10,
    22,
    2,
    12,
    0,
    65,
    0,
    65,
    0,
    65,
    0,
    252,
    10,
    0,
    0,
    11,
    7,
    0,
    65,
    0,
    253,
    15,
    26,
    11
  ]), n = new Uint8Array([
    32,
    0,
    65,
    2,
    1,
    106,
    34,
    33,
    3,
    128,
    11,
    4,
    13,
    64,
    6,
    253,
    10,
    7,
    15,
    116,
    127,
    5,
    8,
    12,
    40,
    16,
    19,
    54,
    20,
    9,
    27,
    255,
    113,
    17,
    42,
    67,
    24,
    23,
    146,
    148,
    18,
    14,
    22,
    45,
    70,
    69,
    56,
    114,
    101,
    21,
    25,
    63,
    75,
    136,
    108,
    28,
    118,
    29,
    73,
    115
  ]);
  if (typeof WebAssembly != "object")
    return {
      supported: !1
    };
  var t = WebAssembly.validate(e) ? i(a) : i(p), s, r = WebAssembly.instantiate(t, {}).then(function(h) {
    s = h.instance, s.exports.__wasm_call_ctors();
  });
  function i(h) {
    for (var g = new Uint8Array(h.length), u = 0; u < h.length; ++u) {
      var m = h.charCodeAt(u);
      g[u] = m > 96 ? m - 97 : m > 64 ? m - 39 : m + 4;
    }
    for (var E = 0, u = 0; u < h.length; ++u)
      g[E++] = g[u] < 60 ? n[g[u]] : (g[u] - 60) * 64 + g[++u];
    return g.buffer.slice(0, E);
  }
  function o(h, g, u, m, E, F, A) {
    var S = h.exports.sbrk, L = m + 3 & -4, D = S(L * E), M = S(F.length), I = new Uint8Array(h.exports.memory.buffer);
    I.set(F, M);
    var z = g(D, m, E, M, F.length);
    if (z == 0 && A && A(D, L, E), u.set(I.subarray(D, D + m * E)), S(D - S(0)), z != 0)
      throw new Error("Malformed buffer data: " + z);
  }
  var c = {
    NONE: "",
    OCTAHEDRAL: "meshopt_decodeFilterOct",
    QUATERNION: "meshopt_decodeFilterQuat",
    EXPONENTIAL: "meshopt_decodeFilterExp",
    COLOR: "meshopt_decodeFilterColor"
  }, l = {
    ATTRIBUTES: "meshopt_decodeVertexBuffer",
    TRIANGLES: "meshopt_decodeIndexBuffer",
    INDICES: "meshopt_decodeIndexSequence"
  }, b = [], d = 0;
  function f(h) {
    var g = {
      object: new Worker(h),
      pending: 0,
      requests: {}
    };
    return g.object.onmessage = function(u) {
      var m = u.data;
      g.pending -= m.count, g.requests[m.id][m.action](m.value), delete g.requests[m.id];
    }, g;
  }
  function x(h) {
    for (var g = "self.ready = WebAssembly.instantiate(new Uint8Array([" + new Uint8Array(t) + "]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = " + k.name + ";" + o.toString() + k.toString(), u = new Blob([g], { type: "text/javascript" }), m = URL.createObjectURL(u), E = b.length; E < h; ++E)
      b[E] = f(m);
    for (var E = h; E < b.length; ++E)
      b[E].object.postMessage({});
    b.length = h, URL.revokeObjectURL(m);
  }
  function R(h, g, u, m, E) {
    for (var F = b[0], A = 1; A < b.length; ++A)
      b[A].pending < F.pending && (F = b[A]);
    return new Promise(function(S, L) {
      var D = new Uint8Array(u), M = ++d;
      F.pending += h, F.requests[M] = { resolve: S, reject: L }, F.object.postMessage({ id: M, count: h, size: g, source: D, mode: m, filter: E }, [D.buffer]);
    });
  }
  function k(h) {
    var g = h.data;
    if (!g.id)
      return self.close();
    self.ready.then(function(u) {
      try {
        var m = new Uint8Array(g.count * g.size);
        o(u, u.exports[g.mode], m, g.count, g.size, g.source, u.exports[g.filter]), self.postMessage({ id: g.id, count: g.count, action: "resolve", value: m }, [m.buffer]);
      } catch (E) {
        self.postMessage({ id: g.id, count: g.count, action: "reject", value: E });
      }
    });
  }
  return {
    ready: r,
    supported: !0,
    useWorkers: function(h) {
      x(h);
    },
    decodeVertexBuffer: function(h, g, u, m, E) {
      o(s, s.exports.meshopt_decodeVertexBuffer, h, g, u, m, s.exports[c[E]]);
    },
    decodeIndexBuffer: function(h, g, u, m) {
      o(s, s.exports.meshopt_decodeIndexBuffer, h, g, u, m);
    },
    decodeIndexSequence: function(h, g, u, m) {
      o(s, s.exports.meshopt_decodeIndexSequence, h, g, u, m);
    },
    decodeGltfBuffer: function(h, g, u, m, E, F) {
      o(s, s.exports[l[E]], h, g, u, m, s.exports[c[F]]);
    },
    decodeGltfBufferAsync: function(h, g, u, m, E) {
      return b.length > 0 ? R(h, g, u, l[m], c[E]) : r.then(function() {
        var F = new Uint8Array(h * g);
        return o(s, s.exports[l[m]], F, h, g, u, s.exports[c[E]]), F;
      });
    }
  };
})();
class At extends ea {
  constructor() {
    super(), this.name = "RoomEnvironment", this.position.y = -3.5;
    const a = new ya();
    a.deleteAttribute("uv");
    const e = new oe({ side: Oa }), n = new oe(), t = new Re(16777215, 900, 28, 2);
    t.position.set(0.418, 16.199, 0.3), this.add(t);
    const s = new H(a, e);
    s.position.set(-0.757, 13.219, 0.717), s.scale.set(31.713, 28.305, 28.591), this.add(s);
    const r = new Ve(a, n, 6), i = new je();
    i.position.set(-10.906, 2.009, 1.846), i.rotation.set(0, -0.195, 0), i.scale.set(2.328, 7.905, 4.651), i.updateMatrix(), r.setMatrixAt(0, i.matrix), i.position.set(-5.607, -0.754, -0.758), i.rotation.set(0, 0.994, 0), i.scale.set(1.97, 1.534, 3.955), i.updateMatrix(), r.setMatrixAt(1, i.matrix), i.position.set(6.167, 0.857, 7.803), i.rotation.set(0, 0.561, 0), i.scale.set(3.927, 6.285, 3.687), i.updateMatrix(), r.setMatrixAt(2, i.matrix), i.position.set(-2.017, 0.018, 6.124), i.rotation.set(0, 0.333, 0), i.scale.set(2.002, 4.566, 2.064), i.updateMatrix(), r.setMatrixAt(3, i.matrix), i.position.set(2.291, -0.756, -2.621), i.rotation.set(0, -0.286, 0), i.scale.set(1.546, 1.552, 1.496), i.updateMatrix(), r.setMatrixAt(4, i.matrix), i.position.set(-2.193, -0.369, -5.547), i.rotation.set(0, 0.516, 0), i.scale.set(3.875, 3.487, 2.986), i.updateMatrix(), r.setMatrixAt(5, i.matrix), this.add(r);
    const o = new H(a, Y(50));
    o.position.set(-16.116, 14.37, 8.208), o.scale.set(0.1, 2.428, 2.739), this.add(o);
    const c = new H(a, Y(50));
    c.position.set(-16.109, 18.021, -8.207), c.scale.set(0.1, 2.425, 2.751), this.add(c);
    const l = new H(a, Y(17));
    l.position.set(14.904, 12.198, -1.832), l.scale.set(0.15, 4.265, 6.331), this.add(l);
    const b = new H(a, Y(43));
    b.position.set(-0.462, 8.89, 14.52), b.scale.set(4.38, 5.441, 0.088), this.add(b);
    const d = new H(a, Y(20));
    d.position.set(3.235, 11.486, -12.541), d.scale.set(2.5, 2, 0.1), this.add(d);
    const f = new H(a, Y(100));
    f.position.set(0, 20, 0), f.scale.set(1, 0.1, 1), this.add(f);
  }
  /**
   * Frees internal resources. This method should be called
   * when the environment is no longer required.
   */
  dispose() {
    const a = /* @__PURE__ */ new Set();
    this.traverse((e) => {
      e.isMesh && (a.add(e.geometry), a.add(e.material));
    });
    for (const e of a)
      e.dispose();
  }
}
function Y(p) {
  return new Ga({
    color: 0,
    emissive: 16777215,
    emissiveIntensity: p
  });
}
const vt = [
  { id: "living", name: "Living room", anchor: [-4.5, 0.4, 2.4], intro: "Soft forms, quiet light.", products: ["cloud-sofa", "dome-lamp", "travertine-side-table"], spots: [["cloud-sofa", 36, 57], ["dome-lamp", 17, 49], ["travertine-side-table", 20, 72]] },
  { id: "dining", name: "Dining room", anchor: [-0.1, 0.4, 0.4], intro: "A place to gather.", products: ["arc-dining-table", "halo-pendant", "cove-dining-chair"], spots: [["arc-dining-table", 49, 64], ["halo-pendant", 53, 21], ["cove-dining-chair", 20, 77]] },
  { id: "bedroom", name: "Bedroom", anchor: [3.8, 0.4, -2.6], intro: "An evening ritual.", products: ["linen-bed", "dome-lamp", "travertine-side-table"], spots: [["linen-bed", 48, 62], ["dome-lamp", 73, 56], ["travertine-side-table", 67, 71]] },
  { id: "terrace", name: "Terrace", anchor: [6, 0.3, 2.5], intro: "Life in the open air.", products: ["olive-lounge-chair"], spots: [["olive-lounge-chair", 70, 72]] }
], He = new Map(vt.map(({ id: p, anchor: a }) => [p, new O(...a)])), Dt = [[-4.7, 2, 2.4], [-0.15, 2.1, 0.25], [4.9, 1.6, -2.7], [6.2, 1.4, 2.8]];
async function Lt(p, a, e, n) {
  const s = matchMedia("(max-width: 760px), (pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) < 6 || (navigator.deviceMemory ?? 8) < 4, r = s ? 14e5 : 3e6, i = new _a({ alpha: !0, antialias: !0, powerPreference: "high-performance" });
  i.setClearColor(0, 0), i.toneMapping = Na, i.toneMappingExposure = 1.02, i.shadowMap.enabled = !0, i.shadowMap.type = za, i.shadowMap.autoUpdate = !1, i.shadowMap.needsUpdate = !0, i.domElement.setAttribute("aria-hidden", "true");
  let o;
  try {
    o = (await new Ba().setMeshoptDecoder(Ft).loadAsync(a)).scene;
  } catch (j) {
    throw i.dispose(), i.forceContextLoss(), j;
  }
  p.append(i.domElement);
  const c = new ea(), l = new At(), b = new Ca(i), d = b.fromScene(l, 0.022, 0.1, 60, { size: s ? 32 : 64 });
  c.environment = d.texture, c.environmentIntensity = 0.34, l.dispose(), b.dispose();
  const f = new Ze(-10, 10, 6, -6, 0.1, 90), x = new Ha(26, 1.01, -0.47), R = x.clone(), k = new O(0, 0.48, 0), h = k.clone(), g = new O(), u = new Je(16768956, 1.65);
  u.position.set(-5, 8, 10), u.castShadow = !0, u.shadow.mapSize.setScalar(s ? 768 : 1536), u.shadow.camera.left = -11, u.shadow.camera.right = 11, u.shadow.camera.top = 9, u.shadow.camera.bottom = -9, u.shadow.normalBias = 0.035, u.shadow.bias = -2e-4;
  let m = !1;
  o.traverse((j) => {
    if (!j.isMesh) return;
    const T = j.material, K = T.name.endsWith("[Baked]") && T.emissiveMap;
    j.castShadow = !T.transparent, j.receiveShadow = !K, K ? (m = !0, T.emissiveIntensity = 1.11, T.onBeforeCompile = (U) => {
      U.fragmentShader = U.fragmentShader.replace("#include <emissivemap_fragment>", `
            #include <emissivemap_fragment>
            totalEmissiveRadiance *= diffuseColor.rgb;
          `).replace("#include <lights_fragment_end>", `
            #include <lights_fragment_end>
            reflectedLight.directDiffuse *= 0.10;
            reflectedLight.indirectDiffuse *= 0.16;
          `);
    }, T.customProgramCacheKey = () => "maison-diffuse-lightmap") : T.name.startsWith("Olive leaf") && (T.side = Qe);
  }), i.shadowMap.enabled = !m, c.add(o, u, new Ia(11453928, 4797732, 1.05));
  for (const j of Dt) {
    const T = new Re(16758380, 9.5, 4.1);
    T.position.set(...j), c.add(T);
  }
  let E = 0, F = 0, A, S = 1, L = 1, D = 1, M = 0, I = 0, z = 1, ce, be = !1, W = !1;
  function Te(j) {
    Math.abs(i.getPixelRatio() - j) < 0.06 || (i.setPixelRatio(j), i.setSize(S, L, !1));
  }
  function le() {
    be = !0, clearTimeout(ce), ce = setTimeout(() => {
      be = !1, I = M = 0, Te(z), V();
    }, 150);
  }
  function Fe(j) {
    if (E = 0, !(W || !p.clientWidth || !p.clientHeight)) {
      if (f.position.setFromSpherical(R).add(h), f.lookAt(h), f.zoom = D, f.updateProjectionMatrix(), i.render(c, f), be && I) {
        const T = j - I;
        M = T > 29 && T < 90 ? M + 1 : Math.max(0, M - 1), M >= 4 && (Te(Math.max(0.85, z * 0.74)), M = 0);
      }
      I = j, e(Array.from(He, ([T, K]) => (g.copy(K).project(f), { id: T, x: (g.x + 1) * 50, y: (1 - g.y) * 50 })));
    }
  }
  function V() {
    !E && !W && (E = requestAnimationFrame(Fe));
  }
  function Ae() {
    if (!p.clientWidth || !p.clientHeight || W) return;
    S = p.clientWidth, L = p.clientHeight;
    const j = S / L;
    z = Math.min(devicePixelRatio, 2.35, Math.sqrt(r / (S * L))), i.setPixelRatio(z);
    const T = Math.max(9.62, j * 5.85);
    f.left = -T, f.right = T, f.top = T / j, f.bottom = -f.top, i.setSize(S, L, !1), V();
  }
  function ve(j) {
    j.preventDefault(), n();
  }
  const De = new ResizeObserver(Ae);
  De.observe(p), i.domElement.addEventListener("webglcontextlost", ve), Ae();
  function te() {
    cancelAnimationFrame(F), A == null || A(), A = void 0;
  }
  return {
    redraw: V,
    rotate(j, T) {
      le(), R.theta -= j * 6e-3, R.phi = ie.clamp(R.phi - T * 5e-3, 0.43, 1.26), V();
    },
    zoom(j) {
      le(), D = ie.clamp(D * Math.exp(-j * 11e-4), 0.76, 1.65), V();
    },
    reset() {
      te(), h.copy(k), R.copy(x), D = 1, V();
    },
    flyTo(j, T) {
      const K = He.get(j);
      if (!K || !T || W) return Promise.resolve();
      te();
      const U = h.clone(), X = D, ne = performance.now();
      return new Promise((q) => {
        A = q;
        function _(Se) {
          if (W) {
            q();
            return;
          }
          const se = Math.min(1, (Se - ne) / T), Le = se * se * (3 - 2 * se);
          h.lerpVectors(U, K, Le), D = ie.lerp(X, 2.1, Le), le(), Fe(Se), se < 1 ? F = requestAnimationFrame(_) : te();
        }
        F = requestAnimationFrame(_);
      });
    },
    destroy() {
      var U, X, ne;
      W = !0, clearTimeout(ce), te(), d.dispose(), (U = u.shadow.map) == null || U.dispose(), cancelAnimationFrame(E), De.disconnect();
      const j = /* @__PURE__ */ new Set(), T = /* @__PURE__ */ new Set(), K = /* @__PURE__ */ new Set();
      o.traverse((q) => {
        if (q.geometry && j.add(q.geometry), q.material) for (const _ of [q.material].flat()) T.add(_);
      });
      for (const q of T) {
        for (const _ of Object.values(q)) _ != null && _.isTexture && K.add(_);
        q.dispose();
      }
      for (const q of K)
        (ne = (X = q.image) == null ? void 0 : X.close) == null || ne.call(X), q.dispose();
      for (const q of j) q.dispose();
      i.domElement.removeEventListener("webglcontextlost", ve), i.domElement.remove(), i.dispose(), i.forceContextLoss();
    }
  };
}
export {
  Lt as createViewer
};
