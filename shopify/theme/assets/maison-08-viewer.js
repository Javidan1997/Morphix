import { TrianglesDrawMode as ga, TriangleFanDrawMode as we, TriangleStripDrawMode as Xe, Loader as ua, LoaderUtils as ne, FileLoader as Ye, MeshPhysicalMaterial as _, Vector2 as Qe, Color as V, LinearSRGBColorSpace as z, SRGBColorSpace as te, SpotLight as ma, PointLight as Ze, DirectionalLight as $e, Matrix4 as pe, Vector3 as y, Quaternion as ea, InstancedMesh as xa, InstancedBufferAttribute as ka, Object3D as aa, TextureLoader as Ea, ImageBitmapLoader as wa, BufferAttribute as ge, InterleavedBuffer as ja, InterleavedBufferAttribute as Ra, LinearMipmapLinearFilter as na, NearestMipmapLinearFilter as Ta, LinearMipmapNearestFilter as Fa, NearestMipmapNearestFilter as Aa, LinearFilter as je, NearestFilter as ta, RepeatWrapping as Re, MirroredRepeatWrapping as va, ClampToEdgeWrapping as Da, PointsMaterial as Sa, Material as ue, LineBasicMaterial as La, MeshStandardMaterial as sa, DoubleSide as ia, MeshBasicMaterial as ae, PropertyBinding as Ma, BufferGeometry as qa, SkinnedMesh as Pa, Mesh as ya, LineSegments as Ka, Line as Oa, LineLoop as Ga, Points as _a, Group as me, PerspectiveCamera as ra, MathUtils as Z, OrthographicCamera as oa, Skeleton as Na, AnimationClip as za, Bone as Ca, InterpolateDiscrete as Ha, InterpolateLinear as ca, Texture as Oe, VectorKeyframeTrack as Ge, NumberKeyframeTrack as _e, QuaternionKeyframeTrack as Ne, ColorManagement as ze, FrontSide as Ia, Interpolant as Ua, Box3 as Ba, Sphere as Ja, WebGLRenderer as Va, ACESFilmicToneMapping as Wa, PCFShadowMap as Xa, Scene as Ya, PMREMGenerator as Qa, Spherical as Za, HemisphereLight as $a } from "three";
import { R as en } from "./maison-08-RoomEnvironment.js";
function Ce(p, a) {
  if (a === ga)
    return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."), p;
  if (a === we || a === Xe) {
    let e = p.getIndex();
    if (e === null) {
      const r = [], o = p.getAttribute("position");
      if (o !== void 0) {
        for (let i = 0; i < o.count; i++)
          r.push(i);
        p.setIndex(r), e = p.getIndex();
      } else
        return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."), p;
    }
    const t = e.count - 2, n = [];
    if (a === we)
      for (let r = 1; r <= t; r++)
        n.push(e.getX(0)), n.push(e.getX(r)), n.push(e.getX(r + 1));
    else
      for (let r = 0; r < t; r++)
        r % 2 === 0 ? (n.push(e.getX(r)), n.push(e.getX(r + 1)), n.push(e.getX(r + 2))) : (n.push(e.getX(r + 2)), n.push(e.getX(r + 1)), n.push(e.getX(r)));
    n.length / 3 !== t && console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");
    const s = p.clone();
    return s.setIndex(n), s.clearGroups(), s;
  } else
    return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:", a), p;
}
function an(p) {
  const a = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map(), t = p.clone();
  return ba(p, t, function(n, s) {
    a.set(s, n), e.set(n, s);
  }), t.traverse(function(n) {
    if (!n.isSkinnedMesh) return;
    const s = n, r = a.get(n), o = r.skeleton.bones;
    s.skeleton = r.skeleton.clone(), s.bindMatrix.copy(r.bindMatrix), s.skeleton.bones = o.map(function(i) {
      return e.get(i);
    }), s.bind(s.skeleton, s.bindMatrix);
  }), t;
}
function ba(p, a, e) {
  e(p, a);
  for (let t = 0; t < p.children.length; t++)
    ba(p.children[t], a.children[t], e);
}
class nn extends ua {
  /**
   * Constructs a new glTF loader.
   *
   * @param {LoadingManager} [manager] - The loading manager.
   */
  constructor(a) {
    super(a), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(e) {
      return new cn(e);
    }), this.register(function(e) {
      return new bn(e);
    }), this.register(function(e) {
      return new xn(e);
    }), this.register(function(e) {
      return new kn(e);
    }), this.register(function(e) {
      return new En(e);
    }), this.register(function(e) {
      return new pn(e);
    }), this.register(function(e) {
      return new dn(e);
    }), this.register(function(e) {
      return new fn(e);
    }), this.register(function(e) {
      return new hn(e);
    }), this.register(function(e) {
      return new on(e);
    }), this.register(function(e) {
      return new gn(e);
    }), this.register(function(e) {
      return new ln(e);
    }), this.register(function(e) {
      return new mn(e);
    }), this.register(function(e) {
      return new un(e);
    }), this.register(function(e) {
      return new sn(e);
    }), this.register(function(e) {
      return new He(e, w.EXT_MESHOPT_COMPRESSION);
    }), this.register(function(e) {
      return new He(e, w.KHR_MESHOPT_COMPRESSION);
    }), this.register(function(e) {
      return new wn(e);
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
  load(a, e, t, n) {
    const s = this;
    let r;
    if (this.resourcePath !== "")
      r = this.resourcePath;
    else if (this.path !== "") {
      const c = ne.extractUrlBase(a);
      r = ne.resolveURL(c, this.path);
    } else
      r = ne.extractUrlBase(a);
    this.manager.itemStart(a);
    const o = function(c) {
      n ? n(c) : console.error(c), s.manager.itemError(a), s.manager.itemEnd(a);
    }, i = new Ye(this.manager);
    i.setPath(this.path), i.setResponseType("arraybuffer"), i.setRequestHeader(this.requestHeader), i.setWithCredentials(this.withCredentials), i.load(a, function(c) {
      try {
        s.parse(c, r, function(l) {
          e(l), s.manager.itemEnd(a);
        }, o);
      } catch (l) {
        o(l);
      }
    }, t, o);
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
  parse(a, e, t, n) {
    let s;
    const r = {}, o = {}, i = new TextDecoder();
    if (typeof a == "string")
      s = JSON.parse(a);
    else if (a instanceof ArrayBuffer)
      if (i.decode(new Uint8Array(a, 0, 4)) === la) {
        try {
          r[w.KHR_BINARY_GLTF] = new jn(a);
        } catch (b) {
          n && n(b);
          return;
        }
        s = JSON.parse(r[w.KHR_BINARY_GLTF].content);
      } else
        s = JSON.parse(i.decode(a));
    else
      s = a;
    if (s.asset === void 0 || s.asset.version[0] < 2) {
      n && n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
      return;
    }
    const c = new Kn(s, {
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
      b.name || console.error("THREE.GLTFLoader: Invalid plugin found: missing name"), o[b.name] = b, r[b.name] = !0;
    }
    if (s.extensionsUsed)
      for (let l = 0; l < s.extensionsUsed.length; ++l) {
        const b = s.extensionsUsed[l], d = s.extensionsRequired || [];
        switch (b) {
          case w.KHR_MATERIALS_UNLIT:
            r[b] = new rn();
            break;
          case w.KHR_DRACO_MESH_COMPRESSION:
            r[b] = new Rn(s, this.dracoLoader);
            break;
          case w.KHR_TEXTURE_TRANSFORM:
            r[b] = new Tn();
            break;
          case w.KHR_MESH_QUANTIZATION:
            r[b] = new Fn();
            break;
          default:
            d.indexOf(b) >= 0 && o[b] === void 0 && console.warn('THREE.GLTFLoader: Unknown extension "' + b + '".');
        }
      }
    c.setExtensions(r), c.setPlugins(o), c.parse(t, n);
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
    const t = this;
    return new Promise(function(n, s) {
      t.parse(a, e, n, s);
    });
  }
}
function tn() {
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
  const t = p.json.materials[a];
  return t.extensions && t.extensions[e] ? t.extensions[e] : null;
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
class sn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_LIGHTS_PUNCTUAL, this.cache = { refs: {}, uses: {} };
  }
  _markDefs() {
    const a = this.parser, e = this.parser.json.nodes || [];
    for (let t = 0, n = e.length; t < n; t++) {
      const s = e[t];
      s.extensions && s.extensions[this.name] && s.extensions[this.name].light !== void 0 && a._addNodeRef(this.cache, s.extensions[this.name].light);
    }
  }
  _loadLight(a) {
    const e = this.parser, t = "light:" + a;
    let n = e.cache.get(t);
    if (n) return n;
    const s = e.json, i = ((s.extensions && s.extensions[this.name] || {}).lights || [])[a];
    let c;
    const l = new V(16777215);
    i.color !== void 0 && l.setRGB(i.color[0], i.color[1], i.color[2], z);
    const b = i.range !== void 0 ? i.range : 0;
    switch (i.type) {
      case "directional":
        c = new $e(l), c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      case "point":
        c = new Ze(l), c.distance = b;
        break;
      case "spot":
        c = new ma(l), c.distance = b, i.spot = i.spot || {}, i.spot.innerConeAngle = i.spot.innerConeAngle !== void 0 ? i.spot.innerConeAngle : 0, i.spot.outerConeAngle = i.spot.outerConeAngle !== void 0 ? i.spot.outerConeAngle : Math.PI / 4, c.angle = i.spot.outerConeAngle, c.penumbra = 1 - i.spot.innerConeAngle / i.spot.outerConeAngle, c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      default:
        throw new Error("THREE.GLTFLoader: Unexpected light type: " + i.type);
    }
    return c.position.set(0, 0, 0), G(c, i), i.intensity !== void 0 && (c.intensity = i.intensity), c.name = e.createUniqueName(i.name || "light_" + a), n = Promise.resolve(c), e.cache.add(t, n), n;
  }
  getDependency(a, e) {
    if (a === "light")
      return this._loadLight(e);
  }
  createNodeAttachment(a) {
    const e = this, t = this.parser, s = t.json.nodes[a], o = (s.extensions && s.extensions[this.name] || {}).light;
    return o === void 0 ? null : this._loadLight(o).then(function(i) {
      return t._getNodeRef(e.cache, o, i);
    });
  }
}
class rn {
  constructor() {
    this.name = w.KHR_MATERIALS_UNLIT;
  }
  getMaterialType() {
    return ae;
  }
  extendParams(a, e, t) {
    const n = [];
    a.color = new V(1, 1, 1), a.opacity = 1;
    const s = e.pbrMetallicRoughness;
    if (s) {
      if (Array.isArray(s.baseColorFactor)) {
        const r = s.baseColorFactor;
        a.color.setRGB(r[0], r[1], r[2], z), a.opacity = r[3];
      }
      s.baseColorTexture !== void 0 && n.push(t.assignTexture(a, "map", s.baseColorTexture, te));
    }
    return Promise.all(n);
  }
}
class on {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_EMISSIVE_STRENGTH;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    return t === null || t.emissiveStrength !== void 0 && (e.emissiveIntensity = t.emissiveStrength), Promise.resolve();
  }
}
class cn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_CLEARCOAT;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    if (t.clearcoatFactor !== void 0 && (e.clearcoat = t.clearcoatFactor), t.clearcoatTexture !== void 0 && n.push(this.parser.assignTexture(e, "clearcoatMap", t.clearcoatTexture)), t.clearcoatRoughnessFactor !== void 0 && (e.clearcoatRoughness = t.clearcoatRoughnessFactor), t.clearcoatRoughnessTexture !== void 0 && n.push(this.parser.assignTexture(e, "clearcoatRoughnessMap", t.clearcoatRoughnessTexture)), t.clearcoatNormalTexture !== void 0 && (n.push(this.parser.assignTexture(e, "clearcoatNormalMap", t.clearcoatNormalTexture)), t.clearcoatNormalTexture.scale !== void 0)) {
      const s = t.clearcoatNormalTexture.scale;
      e.clearcoatNormalScale = new Qe(s, s);
    }
    return Promise.all(n);
  }
}
class bn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_DISPERSION;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    return t === null || (e.dispersion = t.dispersion !== void 0 ? t.dispersion : 0), Promise.resolve();
  }
}
class ln {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_IRIDESCENCE;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    return t.iridescenceFactor !== void 0 && (e.iridescence = t.iridescenceFactor), t.iridescenceTexture !== void 0 && n.push(this.parser.assignTexture(e, "iridescenceMap", t.iridescenceTexture)), t.iridescenceIor !== void 0 && (e.iridescenceIOR = t.iridescenceIor), e.iridescenceThicknessRange === void 0 && (e.iridescenceThicknessRange = [100, 400]), t.iridescenceThicknessMinimum !== void 0 && (e.iridescenceThicknessRange[0] = t.iridescenceThicknessMinimum), t.iridescenceThicknessMaximum !== void 0 && (e.iridescenceThicknessRange[1] = t.iridescenceThicknessMaximum), t.iridescenceThicknessTexture !== void 0 && n.push(this.parser.assignTexture(e, "iridescenceThicknessMap", t.iridescenceThicknessTexture)), Promise.all(n);
  }
}
class pn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_SHEEN;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    if (e.sheenColor = new V(0, 0, 0), e.sheenRoughness = 0, e.sheen = 1, t.sheenColorFactor !== void 0) {
      const s = t.sheenColorFactor;
      e.sheenColor.setRGB(s[0], s[1], s[2], z);
    }
    return t.sheenRoughnessFactor !== void 0 && (e.sheenRoughness = t.sheenRoughnessFactor), t.sheenColorTexture !== void 0 && n.push(this.parser.assignTexture(e, "sheenColorMap", t.sheenColorTexture, te)), t.sheenRoughnessTexture !== void 0 && n.push(this.parser.assignTexture(e, "sheenRoughnessMap", t.sheenRoughnessTexture)), Promise.all(n);
  }
}
class dn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_TRANSMISSION;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    return t.transmissionFactor !== void 0 && (e.transmission = t.transmissionFactor), t.transmissionTexture !== void 0 && n.push(this.parser.assignTexture(e, "transmissionMap", t.transmissionTexture)), Promise.all(n);
  }
}
class fn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_VOLUME;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    e.thickness = t.thicknessFactor !== void 0 ? t.thicknessFactor : 0, t.thicknessTexture !== void 0 && n.push(this.parser.assignTexture(e, "thicknessMap", t.thicknessTexture)), e.attenuationDistance = t.attenuationDistance || 1 / 0;
    const s = t.attenuationColor || [1, 1, 1];
    return e.attenuationColor = new V().setRGB(s[0], s[1], s[2], z), Promise.all(n);
  }
}
class hn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_IOR;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    return t === null || (e.ior = t.ior !== void 0 ? t.ior : 1.5), Promise.resolve();
  }
}
class gn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_SPECULAR;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    e.specularIntensity = t.specularFactor !== void 0 ? t.specularFactor : 1, t.specularTexture !== void 0 && n.push(this.parser.assignTexture(e, "specularIntensityMap", t.specularTexture));
    const s = t.specularColorFactor || [1, 1, 1];
    return e.specularColor = new V().setRGB(s[0], s[1], s[2], z), t.specularColorTexture !== void 0 && n.push(this.parser.assignTexture(e, "specularColorMap", t.specularColorTexture, te)), Promise.all(n);
  }
}
class un {
  constructor(a) {
    this.parser = a, this.name = w.EXT_MATERIALS_BUMP;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    return e.bumpScale = t.bumpFactor !== void 0 ? t.bumpFactor : 1, t.bumpTexture !== void 0 && n.push(this.parser.assignTexture(e, "bumpMap", t.bumpTexture)), Promise.all(n);
  }
}
class mn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_MATERIALS_ANISOTROPY;
  }
  getMaterialType(a) {
    return v(this.parser, a, this.name) !== null ? _ : null;
  }
  extendMaterialParams(a, e) {
    const t = v(this.parser, a, this.name);
    if (t === null) return Promise.resolve();
    const n = [];
    return t.anisotropyStrength !== void 0 && (e.anisotropy = t.anisotropyStrength), t.anisotropyRotation !== void 0 && (e.anisotropyRotation = t.anisotropyRotation), t.anisotropyTexture !== void 0 && n.push(this.parser.assignTexture(e, "anisotropyMap", t.anisotropyTexture)), Promise.all(n);
  }
}
class xn {
  constructor(a) {
    this.parser = a, this.name = w.KHR_TEXTURE_BASISU;
  }
  loadTexture(a) {
    const e = this.parser, t = e.json, n = t.textures[a];
    if (!n.extensions || !n.extensions[this.name])
      return null;
    const s = n.extensions[this.name], r = e.options.ktx2Loader;
    if (!r) {
      if (t.extensionsRequired && t.extensionsRequired.indexOf(this.name) >= 0)
        throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");
      return null;
    }
    return e.loadTextureImage(a, s.source, r);
  }
}
class kn {
  constructor(a) {
    this.parser = a, this.name = w.EXT_TEXTURE_WEBP;
  }
  loadTexture(a) {
    const e = this.name, t = this.parser, n = t.json, s = n.textures[a];
    if (!s.extensions || !s.extensions[e])
      return null;
    const r = s.extensions[e], o = n.images[r.source];
    let i = t.textureLoader;
    if (o.uri) {
      const c = t.options.manager.getHandler(o.uri);
      c !== null && (i = c);
    }
    return t.loadTextureImage(a, r.source, i);
  }
}
class En {
  constructor(a) {
    this.parser = a, this.name = w.EXT_TEXTURE_AVIF;
  }
  loadTexture(a) {
    const e = this.name, t = this.parser, n = t.json, s = n.textures[a];
    if (!s.extensions || !s.extensions[e])
      return null;
    const r = s.extensions[e], o = n.images[r.source];
    let i = t.textureLoader;
    if (o.uri) {
      const c = t.options.manager.getHandler(o.uri);
      c !== null && (i = c);
    }
    return t.loadTextureImage(a, r.source, i);
  }
}
class He {
  constructor(a, e) {
    this.name = e, this.parser = a;
  }
  loadBufferView(a) {
    const e = this.parser.json, t = e.bufferViews[a];
    if (t.extensions && t.extensions[this.name]) {
      const n = t.extensions[this.name], s = this.parser.getDependency("buffer", n.buffer), r = this.parser.options.meshoptDecoder;
      if (!r || !r.supported) {
        if (e.extensionsRequired && e.extensionsRequired.indexOf(this.name) >= 0)
          throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");
        return null;
      }
      return s.then(function(o) {
        const i = n.byteOffset || 0, c = n.byteLength || 0, l = n.count, b = n.byteStride, d = new Uint8Array(o, i, c);
        return r.decodeGltfBufferAsync ? r.decodeGltfBufferAsync(l, b, d, n.mode, n.filter).then(function(f) {
          return f.buffer;
        }) : r.ready.then(function() {
          const f = new ArrayBuffer(l * b);
          return r.decodeGltfBuffer(new Uint8Array(f), l, b, d, n.mode, n.filter), f;
        });
      });
    } else
      return null;
  }
}
class wn {
  constructor(a) {
    this.name = w.EXT_MESH_GPU_INSTANCING, this.parser = a;
  }
  createNodeMesh(a) {
    const e = this.parser.json, t = e.nodes[a];
    if (!t.extensions || !t.extensions[this.name] || t.mesh === void 0)
      return null;
    const n = e.meshes[t.mesh];
    for (const c of n.primitives)
      if (c.mode !== K.TRIANGLES && c.mode !== K.TRIANGLE_STRIP && c.mode !== K.TRIANGLE_FAN && c.mode !== void 0)
        return null;
    const r = t.extensions[this.name].attributes, o = [], i = {};
    for (const c in r)
      o.push(this.parser.getDependency("accessor", r[c]).then((l) => (i[c] = l, i[c])));
    return o.length < 1 ? null : (o.push(this.parser.createNodeMesh(a)), Promise.all(o).then((c) => {
      const l = c.pop(), b = l.isGroup ? l.children : [l], d = c[0].count, f = [];
      for (const x of b) {
        const R = new pe(), k = new y(), g = new ea(), u = new y(1, 1, 1), m = new xa(x.geometry, x.material, d);
        for (let h = 0; h < d; h++)
          i.TRANSLATION && k.fromBufferAttribute(i.TRANSLATION, h), i.ROTATION && g.fromBufferAttribute(i.ROTATION, h), i.SCALE && u.fromBufferAttribute(i.SCALE, h), m.setMatrixAt(h, R.compose(k, g, u));
        for (const h in i)
          if (h === "_COLOR_0") {
            const E = i[h];
            m.instanceColor = new ka(E.array, E.itemSize, E.normalized);
          } else h !== "TRANSLATION" && h !== "ROTATION" && h !== "SCALE" && x.geometry.setAttribute(h, i[h]);
        aa.prototype.copy.call(m, x), this.parser.assignFinalMaterial(m), f.push(m);
      }
      return l.isGroup ? (l.clear(), l.add(...f), l) : f[0];
    }));
  }
}
const la = "glTF", ee = 12, Ie = { JSON: 1313821514, BIN: 5130562 };
class jn {
  constructor(a) {
    this.name = w.KHR_BINARY_GLTF, this.content = null, this.body = null;
    const e = new DataView(a, 0, ee), t = new TextDecoder();
    if (this.header = {
      magic: t.decode(new Uint8Array(a.slice(0, 4))),
      version: e.getUint32(4, !0),
      length: e.getUint32(8, !0)
    }, this.header.magic !== la)
      throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
    if (this.header.version < 2)
      throw new Error("THREE.GLTFLoader: Legacy binary file detected.");
    const n = this.header.length - ee, s = new DataView(a, ee);
    let r = 0;
    for (; r < n; ) {
      const o = s.getUint32(r, !0);
      r += 4;
      const i = s.getUint32(r, !0);
      if (r += 4, i === Ie.JSON) {
        const c = new Uint8Array(a, ee + r, o);
        this.content = t.decode(c);
      } else if (i === Ie.BIN) {
        const c = ee + r;
        this.body = a.slice(c, c + o);
      }
      r += o;
    }
    if (this.content === null)
      throw new Error("THREE.GLTFLoader: JSON content not found.");
  }
}
class Rn {
  constructor(a, e) {
    if (!e)
      throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
    this.name = w.KHR_DRACO_MESH_COMPRESSION, this.json = a, this.dracoLoader = e, this.dracoLoader.preload();
  }
  decodePrimitive(a, e) {
    const t = this.json, n = this.dracoLoader, s = a.extensions[this.name].bufferView, r = a.extensions[this.name].attributes, o = {}, i = {}, c = {};
    for (const l in r) {
      const b = Te[l] || l.toLowerCase();
      o[b] = r[l];
    }
    for (const l in a.attributes) {
      const b = Te[l] || l.toLowerCase();
      if (r[l] !== void 0) {
        const d = t.accessors[a.attributes[l]], f = $[d.componentType];
        c[b] = f.name, i[b] = d.normalized === !0;
      }
    }
    return e.getDependency("bufferView", s).then(function(l) {
      return new Promise(function(b, d) {
        n.decodeDracoFile(l, function(f) {
          for (const x in f.attributes) {
            const R = f.attributes[x], k = i[x];
            k !== void 0 && (R.normalized = k);
          }
          b(f);
        }, o, c, z, d);
      });
    });
  }
}
class Tn {
  constructor() {
    this.name = w.KHR_TEXTURE_TRANSFORM;
  }
  extendTexture(a, e) {
    return (e.texCoord === void 0 || e.texCoord === a.channel) && e.offset === void 0 && e.rotation === void 0 && e.scale === void 0 || (a = a.clone(), e.texCoord !== void 0 && (a.channel = e.texCoord), e.offset !== void 0 && a.offset.fromArray(e.offset), e.rotation !== void 0 && (a.rotation = e.rotation), e.scale !== void 0 && a.repeat.fromArray(e.scale), a.needsUpdate = !0), a;
  }
}
class Fn {
  constructor() {
    this.name = w.KHR_MESH_QUANTIZATION;
  }
}
class pa extends Ua {
  constructor(a, e, t, n) {
    super(a, e, t, n);
  }
  copySampleValue_(a) {
    const e = this.resultBuffer, t = this.sampleValues, n = this.valueSize, s = a * n * 3 + n;
    for (let r = 0; r !== n; r++)
      e[r] = t[s + r];
    return e;
  }
  interpolate_(a, e, t, n) {
    const s = this.resultBuffer, r = this.sampleValues, o = this.valueSize, i = o * 2, c = o * 3, l = n - e, b = (t - e) / l, d = b * b, f = d * b, x = a * c, R = x - c, k = -2 * f + 3 * d, g = f - d, u = 1 - k, m = g - d + b;
    for (let h = 0; h !== o; h++) {
      const E = r[R + h + o], F = r[R + h + i] * l, A = r[x + h + o], S = r[x + h] * l;
      s[h] = u * E + m * F + k * A + g * S;
    }
    return s;
  }
}
const An = new ea();
class vn extends pa {
  interpolate_(a, e, t, n) {
    const s = super.interpolate_(a, e, t, n);
    return An.fromArray(s).normalize().toArray(s), s;
  }
}
const K = {
  POINTS: 0,
  LINES: 1,
  LINE_LOOP: 2,
  LINE_STRIP: 3,
  TRIANGLES: 4,
  TRIANGLE_STRIP: 5,
  TRIANGLE_FAN: 6
}, $ = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
}, Ue = {
  9728: ta,
  9729: je,
  9984: Aa,
  9985: Fa,
  9986: Ta,
  9987: na
}, Be = {
  33071: Da,
  33648: va,
  10497: Re
}, xe = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16
}, Te = {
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
}, I = {
  scale: "scale",
  translation: "position",
  rotation: "quaternion",
  weights: "morphTargetInfluences"
}, Dn = {
  CUBICSPLINE: void 0,
  // We use a custom interpolant (GLTFCubicSplineInterpolation) for CUBICSPLINE tracks. Each
  // keyframe track will be initialized with a default interpolation type, then modified.
  LINEAR: ca,
  STEP: Ha
}, ke = {
  OPAQUE: "OPAQUE",
  MASK: "MASK",
  BLEND: "BLEND"
};
function Sn(p) {
  return p.DefaultMaterial === void 0 && (p.DefaultMaterial = new sa({
    color: 16777215,
    emissive: 0,
    metalness: 1,
    roughness: 1,
    transparent: !1,
    depthTest: !0,
    side: Ia
  })), p.DefaultMaterial;
}
function J(p, a, e) {
  for (const t in e.extensions)
    p[t] === void 0 && (a.userData.gltfExtensions = a.userData.gltfExtensions || {}, a.userData.gltfExtensions[t] = e.extensions[t]);
}
function G(p, a) {
  a.extras !== void 0 && (typeof a.extras == "object" ? Object.assign(p.userData, a.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + a.extras));
}
function Ln(p, a, e) {
  let t = !1, n = !1, s = !1;
  for (let c = 0, l = a.length; c < l; c++) {
    const b = a[c];
    if (b.POSITION !== void 0 && (t = !0), b.NORMAL !== void 0 && (n = !0), b.COLOR_0 !== void 0 && (s = !0), t && n && s) break;
  }
  if (!t && !n && !s) return Promise.resolve(p);
  const r = [], o = [], i = [];
  for (let c = 0, l = a.length; c < l; c++) {
    const b = a[c];
    if (t) {
      const d = b.POSITION !== void 0 ? e.getDependency("accessor", b.POSITION) : p.attributes.position;
      r.push(d);
    }
    if (n) {
      const d = b.NORMAL !== void 0 ? e.getDependency("accessor", b.NORMAL) : p.attributes.normal;
      o.push(d);
    }
    if (s) {
      const d = b.COLOR_0 !== void 0 ? e.getDependency("accessor", b.COLOR_0) : p.attributes.color;
      i.push(d);
    }
  }
  return Promise.all([
    Promise.all(r),
    Promise.all(o),
    Promise.all(i)
  ]).then(function(c) {
    const l = c[0], b = c[1], d = c[2];
    return t && (p.morphAttributes.position = l), n && (p.morphAttributes.normal = b), s && (p.morphAttributes.color = d), p.morphTargetsRelative = !0, p;
  });
}
function Mn(p, a) {
  if (p.updateMorphTargets(), a.weights !== void 0)
    for (let e = 0, t = a.weights.length; e < t; e++)
      p.morphTargetInfluences[e] = a.weights[e];
  if (a.extras && Array.isArray(a.extras.targetNames)) {
    const e = a.extras.targetNames;
    if (p.morphTargetInfluences.length === e.length) {
      p.morphTargetDictionary = {};
      for (let t = 0, n = e.length; t < n; t++)
        p.morphTargetDictionary[e[t]] = t;
    } else
      console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
  }
}
function qn(p) {
  let a;
  const e = p.extensions && p.extensions[w.KHR_DRACO_MESH_COMPRESSION];
  if (e ? a = "draco:" + e.bufferView + ":" + e.indices + ":" + Ee(e.attributes) : a = p.indices + ":" + Ee(p.attributes) + ":" + p.mode, p.targets !== void 0)
    for (let t = 0, n = p.targets.length; t < n; t++)
      a += ":" + Ee(p.targets[t]);
  return a;
}
function Ee(p) {
  let a = "";
  const e = Object.keys(p).sort();
  for (let t = 0, n = e.length; t < n; t++)
    a += e[t] + ":" + p[e[t]] + ";";
  return a;
}
function Fe(p) {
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
function Pn(p) {
  return p.search(/\.jpe?g($|\?)/i) > 0 || p.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : p.search(/\.webp($|\?)/i) > 0 || p.search(/^data\:image\/webp/) === 0 ? "image/webp" : p.search(/\.ktx2($|\?)/i) > 0 || p.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
}
const yn = new pe();
class Kn {
  constructor(a = {}, e = {}) {
    this.json = a, this.extensions = {}, this.plugins = {}, this.options = e, this.cache = new tn(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = { refs: {}, uses: {} }, this.cameraCache = { refs: {}, uses: {} }, this.lightCache = { refs: {}, uses: {} }, this.sourceCache = {}, this.textureCache = {}, this.nodeNamesUsed = {};
    let t = !1, n = -1, s = !1, r = -1;
    if (typeof navigator < "u" && typeof navigator.userAgent < "u") {
      const o = navigator.userAgent;
      t = /^((?!chrome|android).)*safari/i.test(o) === !0;
      const i = o.match(/Version\/(\d+)/);
      n = t && i ? parseInt(i[1], 10) : -1, s = o.indexOf("Firefox") > -1, r = s ? o.match(/Firefox\/([0-9]+)\./)[1] : -1;
    }
    typeof createImageBitmap > "u" || t && n < 17 || s && r < 98 ? this.textureLoader = new Ea(this.options.manager) : this.textureLoader = new wa(this.options.manager), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new Ye(this.options.manager), this.fileLoader.setResponseType("arraybuffer"), this.options.crossOrigin === "use-credentials" && this.fileLoader.setWithCredentials(!0);
  }
  setExtensions(a) {
    this.extensions = a;
  }
  setPlugins(a) {
    this.plugins = a;
  }
  parse(a, e) {
    const t = this, n = this.json, s = this.extensions;
    this.cache.removeAll(), this.nodeCache = {}, this._invokeAll(function(r) {
      return r._markDefs && r._markDefs();
    }), Promise.all(this._invokeAll(function(r) {
      return r.beforeRoot && r.beforeRoot();
    })).then(function() {
      return Promise.all([
        t.getDependencies("scene"),
        t.getDependencies("animation"),
        t.getDependencies("camera")
      ]);
    }).then(function(r) {
      const o = {
        scene: r[0][n.scene || 0],
        scenes: r[0],
        animations: r[1],
        cameras: r[2],
        asset: n.asset,
        parser: t,
        userData: {}
      };
      return J(s, o, n), G(o, n), Promise.all(t._invokeAll(function(i) {
        return i.afterRoot && i.afterRoot(o);
      })).then(function() {
        for (const i of o.scenes)
          i.updateMatrixWorld();
        a(o);
      });
    }).catch(e);
  }
  /**
   * Marks the special nodes/meshes in json for efficient parse.
   *
   * @private
   */
  _markDefs() {
    const a = this.json.nodes || [], e = this.json.skins || [], t = this.json.meshes || [];
    for (let n = 0, s = e.length; n < s; n++) {
      const r = e[n].joints;
      for (let o = 0, i = r.length; o < i; o++)
        a[r[o]].isBone = !0;
    }
    for (let n = 0, s = a.length; n < s; n++) {
      const r = a[n];
      r.mesh !== void 0 && (this._addNodeRef(this.meshCache, r.mesh), r.skin !== void 0 && (t[r.mesh].isSkinnedMesh = !0)), r.camera !== void 0 && this._addNodeRef(this.cameraCache, r.camera);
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
  _getNodeRef(a, e, t) {
    if (a.refs[e] <= 1) return t;
    const n = t.clone(), s = (r, o) => {
      const i = this.associations.get(r);
      i != null && this.associations.set(o, i);
      for (const [c, l] of r.children.entries())
        s(l, o.children[c]);
    };
    return s(t, n), n.name += "_instance_" + a.uses[e]++, n;
  }
  _invokeOne(a) {
    const e = Object.values(this.plugins);
    e.push(this);
    for (let t = 0; t < e.length; t++) {
      const n = a(e[t]);
      if (n) return n;
    }
    return null;
  }
  _invokeAll(a) {
    const e = Object.values(this.plugins);
    e.unshift(this);
    const t = [];
    for (let n = 0; n < e.length; n++) {
      const s = a(e[n]);
      s && t.push(s);
    }
    return t;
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
    const t = a + ":" + e;
    let n = this.cache.get(t);
    if (!n) {
      switch (a) {
        case "scene":
          n = this.loadScene(e);
          break;
        case "node":
          n = this._invokeOne(function(s) {
            return s.loadNode && s.loadNode(e);
          });
          break;
        case "mesh":
          n = this._invokeOne(function(s) {
            return s.loadMesh && s.loadMesh(e);
          });
          break;
        case "accessor":
          n = this.loadAccessor(e);
          break;
        case "bufferView":
          n = this._invokeOne(function(s) {
            return s.loadBufferView && s.loadBufferView(e);
          });
          break;
        case "buffer":
          n = this.loadBuffer(e);
          break;
        case "material":
          n = this._invokeOne(function(s) {
            return s.loadMaterial && s.loadMaterial(e);
          });
          break;
        case "texture":
          n = this._invokeOne(function(s) {
            return s.loadTexture && s.loadTexture(e);
          });
          break;
        case "skin":
          n = this.loadSkin(e);
          break;
        case "animation":
          n = this._invokeOne(function(s) {
            return s.loadAnimation && s.loadAnimation(e);
          });
          break;
        case "camera":
          n = this.loadCamera(e);
          break;
        default:
          if (n = this._invokeOne(function(s) {
            return s != this && s.getDependency && s.getDependency(a, e);
          }), !n)
            throw new Error("Unknown type: " + a);
          break;
      }
      this.cache.add(t, n);
    }
    return n;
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
      const t = this, n = this.json[a + (a === "mesh" ? "es" : "s")] || [];
      e = Promise.all(n.map(function(s, r) {
        return t.getDependency(a, r);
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
    const e = this.json.buffers[a], t = this.fileLoader;
    if (e.type && e.type !== "arraybuffer")
      throw new Error("THREE.GLTFLoader: " + e.type + " buffer type is not supported.");
    if (e.uri === void 0 && a === 0)
      return Promise.resolve(this.extensions[w.KHR_BINARY_GLTF].body);
    const n = this.options;
    return new Promise(function(s, r) {
      t.load(ne.resolveURL(e.uri, n.path), s, void 0, function() {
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
    return this.getDependency("buffer", e.buffer).then(function(t) {
      const n = e.byteLength || 0, s = e.byteOffset || 0;
      return t.slice(s, s + n);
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
    const e = this, t = this.json, n = this.json.accessors[a];
    if (n.bufferView === void 0 && n.sparse === void 0) {
      const r = xe[n.type], o = $[n.componentType], i = n.normalized === !0, c = new o(n.count * r);
      return Promise.resolve(new ge(c, r, i));
    }
    const s = [];
    return n.bufferView !== void 0 ? s.push(this.getDependency("bufferView", n.bufferView)) : s.push(null), n.sparse !== void 0 && (s.push(this.getDependency("bufferView", n.sparse.indices.bufferView)), s.push(this.getDependency("bufferView", n.sparse.values.bufferView))), Promise.all(s).then(function(r) {
      const o = r[0], i = xe[n.type], c = $[n.componentType], l = c.BYTES_PER_ELEMENT, b = l * i, d = n.byteOffset || 0, f = n.bufferView !== void 0 ? t.bufferViews[n.bufferView].byteStride : void 0, x = n.normalized === !0;
      let R, k;
      if (f && f !== b) {
        const g = Math.floor(d / f), u = "InterleavedBuffer:" + n.bufferView + ":" + n.componentType + ":" + g + ":" + n.count;
        let m = e.cache.get(u);
        m || (R = new c(o, g * f, n.count * f / l), m = new ja(R, f / l), e.cache.add(u, m)), k = new Ra(m, i, d % f / l, x);
      } else
        o === null ? R = new c(n.count * i) : R = new c(o, d, n.count * i), k = new ge(R, i, x);
      if (n.sparse !== void 0) {
        const g = xe.SCALAR, u = $[n.sparse.indices.componentType], m = n.sparse.indices.byteOffset || 0, h = n.sparse.values.byteOffset || 0, E = new u(r[1], m, n.sparse.count * g), F = new c(r[2], h, n.sparse.count * i);
        o !== null && (k = new ge(k.array.slice(), k.itemSize, k.normalized)), k.normalized = !1;
        for (let A = 0, S = E.length; A < S; A++) {
          const M = E[A];
          if (k.setX(M, F[A * i]), i >= 2 && k.setY(M, F[A * i + 1]), i >= 3 && k.setZ(M, F[A * i + 2]), i >= 4 && k.setW(M, F[A * i + 3]), i >= 5) throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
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
    const e = this.json, t = this.options, s = e.textures[a].source, r = e.images[s];
    let o = this.textureLoader;
    if (r.uri) {
      const i = t.manager.getHandler(r.uri);
      i !== null && (o = i);
    }
    return this.loadTextureImage(a, s, o);
  }
  loadTextureImage(a, e, t) {
    const n = this, s = this.json, r = s.textures[a], o = s.images[e], i = (o.uri || o.bufferView) + ":" + r.sampler;
    if (this.textureCache[i])
      return this.textureCache[i];
    const c = this.loadImageSource(e, t).then(function(l) {
      l.flipY = !1, l.name = r.name || o.name || "", l.name === "" && typeof o.uri == "string" && o.uri.startsWith("data:image/") === !1 && (l.name = o.uri);
      const d = (s.samplers || {})[r.sampler] || {};
      return l.magFilter = Ue[d.magFilter] || je, l.minFilter = Ue[d.minFilter] || na, l.wrapS = Be[d.wrapS] || Re, l.wrapT = Be[d.wrapT] || Re, l.generateMipmaps = !l.isCompressedTexture && l.minFilter !== ta && l.minFilter !== je, n.associations.set(l, { textures: a }), l;
    }).catch(function() {
      return null;
    });
    return this.textureCache[i] = c, c;
  }
  loadImageSource(a, e) {
    const t = this, n = this.json, s = this.options;
    if (this.sourceCache[a] !== void 0)
      return this.sourceCache[a].then((b) => b.clone());
    const r = n.images[a], o = self.URL || self.webkitURL;
    let i = r.uri || "", c = !1;
    if (r.bufferView !== void 0)
      i = t.getDependency("bufferView", r.bufferView).then(function(b) {
        c = !0;
        const d = new Blob([b], { type: r.mimeType });
        return i = o.createObjectURL(d), i;
      });
    else if (r.uri === void 0)
      throw new Error("THREE.GLTFLoader: Image " + a + " is missing URI and bufferView");
    const l = Promise.resolve(i).then(function(b) {
      return new Promise(function(d, f) {
        let x = d;
        e.isImageBitmapLoader === !0 && (x = function(R) {
          const k = new Oe(R);
          k.needsUpdate = !0, d(k);
        }), e.load(ne.resolveURL(b, s.path), x, void 0, f);
      });
    }).then(function(b) {
      return c === !0 && o.revokeObjectURL(i), G(b, r), b.userData.mimeType = r.mimeType || Pn(r.uri), b;
    }).catch(function(b) {
      throw console.error("THREE.GLTFLoader: Couldn't load texture", i), b;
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
  assignTexture(a, e, t, n) {
    const s = this;
    return this.getDependency("texture", t.index).then(function(r) {
      if (!r) return null;
      if (t.texCoord !== void 0 && t.texCoord > 0 && (r = r.clone(), r.channel = t.texCoord), s.extensions[w.KHR_TEXTURE_TRANSFORM]) {
        const o = t.extensions !== void 0 ? t.extensions[w.KHR_TEXTURE_TRANSFORM] : void 0;
        if (o) {
          const i = s.associations.get(r);
          r = s.extensions[w.KHR_TEXTURE_TRANSFORM].extendTexture(r, o), s.associations.set(r, i);
        }
      }
      return n !== void 0 && (r.colorSpace = n), a[e] = r, r;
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
    let t = a.material;
    const n = e.attributes.tangent === void 0, s = e.attributes.color !== void 0, r = e.attributes.normal === void 0;
    if (a.isPoints) {
      const o = "PointsMaterial:" + t.uuid;
      let i = this.cache.get(o);
      i || (i = new Sa(), ue.prototype.copy.call(i, t), i.color.copy(t.color), i.map = t.map, i.sizeAttenuation = !1, this.cache.add(o, i)), t = i;
    } else if (a.isLine) {
      const o = "LineBasicMaterial:" + t.uuid;
      let i = this.cache.get(o);
      i || (i = new La(), ue.prototype.copy.call(i, t), i.color.copy(t.color), i.map = t.map, this.cache.add(o, i)), t = i;
    }
    if (n || s || r) {
      let o = "ClonedMaterial:" + t.uuid + ":";
      n && (o += "derivative-tangents:"), s && (o += "vertex-colors:"), r && (o += "flat-shading:");
      let i = this.cache.get(o);
      i || (i = t.clone(), s && (i.vertexColors = !0), r && (i.flatShading = !0), n && (i.normalScale && (i.normalScale.y *= -1), i.clearcoatNormalScale && (i.clearcoatNormalScale.y *= -1)), this.cache.add(o, i), this.associations.set(i, this.associations.get(t))), t = i;
    }
    a.material = t;
  }
  getMaterialType() {
    return sa;
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#materials
   *
   * @private
   * @param {number} materialIndex
   * @return {Promise<Material>}
   */
  loadMaterial(a) {
    const e = this, t = this.json, n = this.extensions, s = t.materials[a];
    let r;
    const o = {}, i = s.extensions || {}, c = [];
    if (i[w.KHR_MATERIALS_UNLIT]) {
      const b = n[w.KHR_MATERIALS_UNLIT];
      r = b.getMaterialType(), c.push(b.extendParams(o, s, e));
    } else {
      const b = s.pbrMetallicRoughness || {};
      if (o.color = new V(1, 1, 1), o.opacity = 1, Array.isArray(b.baseColorFactor)) {
        const d = b.baseColorFactor;
        o.color.setRGB(d[0], d[1], d[2], z), o.opacity = d[3];
      }
      b.baseColorTexture !== void 0 && c.push(e.assignTexture(o, "map", b.baseColorTexture, te)), o.metalness = b.metallicFactor !== void 0 ? b.metallicFactor : 1, o.roughness = b.roughnessFactor !== void 0 ? b.roughnessFactor : 1, b.metallicRoughnessTexture !== void 0 && (c.push(e.assignTexture(o, "metalnessMap", b.metallicRoughnessTexture)), c.push(e.assignTexture(o, "roughnessMap", b.metallicRoughnessTexture))), r = this._invokeOne(function(d) {
        return d.getMaterialType && d.getMaterialType(a);
      }), c.push(Promise.all(this._invokeAll(function(d) {
        return d.extendMaterialParams && d.extendMaterialParams(a, o);
      })));
    }
    s.doubleSided === !0 && (o.side = ia);
    const l = s.alphaMode || ke.OPAQUE;
    if (l === ke.BLEND ? (o.transparent = !0, o.depthWrite = !1) : (o.transparent = !1, l === ke.MASK && (o.alphaTest = s.alphaCutoff !== void 0 ? s.alphaCutoff : 0.5)), s.normalTexture !== void 0 && r !== ae && (c.push(e.assignTexture(o, "normalMap", s.normalTexture)), o.normalScale = new Qe(1, 1), s.normalTexture.scale !== void 0)) {
      const b = s.normalTexture.scale;
      o.normalScale.set(b, b);
    }
    if (s.occlusionTexture !== void 0 && r !== ae && (c.push(e.assignTexture(o, "aoMap", s.occlusionTexture)), s.occlusionTexture.strength !== void 0 && (o.aoMapIntensity = s.occlusionTexture.strength)), s.emissiveFactor !== void 0 && r !== ae) {
      const b = s.emissiveFactor;
      o.emissive = new V().setRGB(b[0], b[1], b[2], z);
    }
    return s.emissiveTexture !== void 0 && r !== ae && c.push(e.assignTexture(o, "emissiveMap", s.emissiveTexture, te)), Promise.all(c).then(function() {
      const b = new r(o);
      return s.name && (b.name = s.name), G(b, s), e.associations.set(b, { materials: a }), s.extensions && J(n, b, s), b;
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
    const e = Ma.sanitizeNodeName(a || "");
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
    const e = this, t = this.extensions, n = this.primitiveCache;
    function s(o) {
      return t[w.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o, e).then(function(i) {
        return Je(i, o, e);
      });
    }
    const r = [];
    for (let o = 0, i = a.length; o < i; o++) {
      const c = a[o], l = qn(c), b = n[l];
      if (b)
        r.push(b.promise);
      else {
        let d;
        c.extensions && c.extensions[w.KHR_DRACO_MESH_COMPRESSION] ? d = s(c) : d = Je(new qa(), c, e), n[l] = { primitive: c, promise: d }, r.push(d);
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
    const e = this, t = this.json, n = this.extensions, s = t.meshes[a], r = s.primitives, o = [];
    for (let i = 0, c = r.length; i < c; i++) {
      const l = r[i].material === void 0 ? Sn(this.cache) : this.getDependency("material", r[i].material);
      o.push(l);
    }
    return o.push(e.loadGeometries(r)), Promise.all(o).then(function(i) {
      const c = i.slice(0, i.length - 1), l = i[i.length - 1], b = [];
      for (let f = 0, x = l.length; f < x; f++) {
        const R = l[f], k = r[f];
        let g;
        const u = c[f];
        if (k.mode === K.TRIANGLES || k.mode === K.TRIANGLE_STRIP || k.mode === K.TRIANGLE_FAN || k.mode === void 0)
          g = s.isSkinnedMesh === !0 ? new Pa(R, u) : new ya(R, u), g.isSkinnedMesh === !0 && g.normalizeSkinWeights(), k.mode === K.TRIANGLE_STRIP ? g.geometry = Ce(g.geometry, Xe) : k.mode === K.TRIANGLE_FAN && (g.geometry = Ce(g.geometry, we));
        else if (k.mode === K.LINES)
          g = new Ka(R, u);
        else if (k.mode === K.LINE_STRIP)
          g = new Oa(R, u);
        else if (k.mode === K.LINE_LOOP)
          g = new Ga(R, u);
        else if (k.mode === K.POINTS)
          g = new _a(R, u);
        else
          throw new Error("THREE.GLTFLoader: Primitive mode unsupported: " + k.mode);
        Object.keys(g.geometry.morphAttributes).length > 0 && Mn(g, s), g.name = e.createUniqueName(s.name || "mesh_" + a), G(g, s), k.extensions && J(n, g, k), e.assignFinalMaterial(g), b.push(g);
      }
      for (let f = 0, x = b.length; f < x; f++)
        e.associations.set(b[f], {
          meshes: a,
          primitives: f
        });
      if (b.length === 1)
        return s.extensions && J(n, b[0], s), b[0];
      const d = new me();
      s.extensions && J(n, d, s), e.associations.set(d, { meshes: a });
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
    const t = this.json.cameras[a], n = t[t.type];
    if (!n) {
      console.warn("THREE.GLTFLoader: Missing camera parameters.");
      return;
    }
    return t.type === "perspective" ? e = new ra(Z.radToDeg(n.yfov), n.aspectRatio || 1, n.znear || 1, n.zfar || 2e6) : t.type === "orthographic" && (e = new oa(-n.xmag, n.xmag, n.ymag, -n.ymag, n.znear, n.zfar)), t.name && (e.name = this.createUniqueName(t.name)), G(e, t), Promise.resolve(e);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#skins
   *
   * @private
   * @param {number} skinIndex
   * @return {Promise<Skeleton>}
   */
  loadSkin(a) {
    const e = this.json.skins[a], t = [];
    for (let n = 0, s = e.joints.length; n < s; n++)
      t.push(this._loadNodeShallow(e.joints[n]));
    return e.inverseBindMatrices !== void 0 ? t.push(this.getDependency("accessor", e.inverseBindMatrices)) : t.push(null), Promise.all(t).then(function(n) {
      const s = n.pop(), r = n, o = [], i = [];
      for (let c = 0, l = r.length; c < l; c++) {
        const b = r[c];
        if (b) {
          o.push(b);
          const d = new pe();
          s !== null && d.fromArray(s.array, c * 16), i.push(d);
        } else
          console.warn('THREE.GLTFLoader: Joint "%s" could not be found.', e.joints[c]);
      }
      return new Na(o, i);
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
    const e = this.json, t = this, n = e.animations[a], s = n.name ? n.name : "animation_" + a, r = [], o = [], i = [], c = [], l = [];
    for (let b = 0, d = n.channels.length; b < d; b++) {
      const f = n.channels[b], x = n.samplers[f.sampler], R = f.target, k = R.node, g = n.parameters !== void 0 ? n.parameters[x.input] : x.input, u = n.parameters !== void 0 ? n.parameters[x.output] : x.output;
      R.node !== void 0 && (r.push(this.getDependency("node", k)), o.push(this.getDependency("accessor", g)), i.push(this.getDependency("accessor", u)), c.push(x), l.push(R));
    }
    return Promise.all([
      Promise.all(r),
      Promise.all(o),
      Promise.all(i),
      Promise.all(c),
      Promise.all(l)
    ]).then(function(b) {
      const d = b[0], f = b[1], x = b[2], R = b[3], k = b[4], g = [];
      for (let m = 0, h = d.length; m < h; m++) {
        const E = d[m], F = f[m], A = x[m], S = R[m], M = k[m];
        if (E === void 0) continue;
        E.updateMatrix && E.updateMatrix();
        const D = t._createAnimationTracks(E, F, A, S, M);
        if (D)
          for (let q = 0; q < D.length; q++)
            g.push(D[q]);
      }
      const u = new za(s, void 0, g);
      return G(u, n), u;
    });
  }
  createNodeMesh(a) {
    const e = this.json, t = this, n = e.nodes[a];
    return n.mesh === void 0 ? null : t.getDependency("mesh", n.mesh).then(function(s) {
      const r = t._getNodeRef(t.meshCache, n.mesh, s);
      return n.weights !== void 0 && r.traverse(function(o) {
        if (o.isMesh)
          for (let i = 0, c = n.weights.length; i < c; i++)
            o.morphTargetInfluences[i] = n.weights[i];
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
    const e = this.json, t = this, n = e.nodes[a], s = t._loadNodeShallow(a), r = [], o = n.children || [];
    for (let c = 0, l = o.length; c < l; c++)
      r.push(t.getDependency("node", o[c]));
    const i = n.skin === void 0 ? Promise.resolve(null) : t.getDependency("skin", n.skin);
    return Promise.all([
      s,
      Promise.all(r),
      i
    ]).then(function(c) {
      const l = c[0], b = c[1], d = c[2];
      d !== null && l.traverse(function(f) {
        f.isSkinnedMesh && f.bind(d, yn);
      });
      for (let f = 0, x = b.length; f < x; f++)
        l.add(b[f]);
      if (l.userData.pivot !== void 0 && b.length > 0) {
        const f = l.userData.pivot, x = b[0];
        l.pivot = new y().fromArray(f), l.position.x -= f[0], l.position.y -= f[1], l.position.z -= f[2], x.position.set(0, 0, 0), delete l.userData.pivot;
      }
      return l;
    });
  }
  // ._loadNodeShallow() parses a single node.
  // skin and child nodes are created and added in .loadNode() (no '_' prefix).
  _loadNodeShallow(a) {
    const e = this.json, t = this.extensions, n = this;
    if (this.nodeCache[a] !== void 0)
      return this.nodeCache[a];
    const s = e.nodes[a], r = s.name ? n.createUniqueName(s.name) : "", o = [], i = n._invokeOne(function(c) {
      return c.createNodeMesh && c.createNodeMesh(a);
    });
    return i && o.push(i), s.camera !== void 0 && o.push(n.getDependency("camera", s.camera).then(function(c) {
      return n._getNodeRef(n.cameraCache, s.camera, c);
    })), n._invokeAll(function(c) {
      return c.createNodeAttachment && c.createNodeAttachment(a);
    }).forEach(function(c) {
      o.push(c);
    }), this.nodeCache[a] = Promise.all(o).then(function(c) {
      let l;
      if (s.isBone === !0 ? l = new Ca() : c.length > 1 ? l = new me() : c.length === 1 ? l = c[0] : l = new aa(), l !== c[0])
        for (let b = 0, d = c.length; b < d; b++)
          l.add(c[b]);
      if (s.name && (l.userData.name = s.name, l.name = r), G(l, s), s.extensions && J(t, l, s), s.matrix !== void 0) {
        const b = new pe();
        b.fromArray(s.matrix), l.applyMatrix4(b);
      } else
        s.translation !== void 0 && l.position.fromArray(s.translation), s.rotation !== void 0 && l.quaternion.fromArray(s.rotation), s.scale !== void 0 && l.scale.fromArray(s.scale);
      if (!n.associations.has(l))
        n.associations.set(l, {});
      else if (s.mesh !== void 0 && n.meshCache.refs[s.mesh] > 1) {
        const b = n.associations.get(l);
        n.associations.set(l, { ...b });
      }
      return n.associations.get(l).nodes = a, l;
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
    const e = this.extensions, t = this.json.scenes[a], n = this, s = new me();
    t.name && (s.name = n.createUniqueName(t.name)), G(s, t), t.extensions && J(e, s, t);
    const r = t.nodes || [], o = [];
    for (let i = 0, c = r.length; i < c; i++)
      o.push(n.getDependency("node", r[i]));
    return Promise.all(o).then(function(i) {
      for (let l = 0, b = i.length; l < b; l++) {
        const d = i[l];
        d.parent !== null ? s.add(an(d)) : s.add(d);
      }
      const c = (l) => {
        const b = /* @__PURE__ */ new Map();
        for (const [d, f] of n.associations)
          (d instanceof ue || d instanceof Oe) && b.set(d, f);
        return l.traverse((d) => {
          const f = n.associations.get(d);
          f != null && b.set(d, f);
        }), b;
      };
      return n.associations = c(s), s;
    });
  }
  _createAnimationTracks(a, e, t, n, s) {
    const r = [], o = a.name ? a.name : a.uuid, i = [];
    I[s.path] === I.weights ? a.traverse(function(d) {
      d.morphTargetInfluences && i.push(d.name ? d.name : d.uuid);
    }) : i.push(o);
    let c;
    switch (I[s.path]) {
      case I.weights:
        c = _e;
        break;
      case I.rotation:
        c = Ne;
        break;
      case I.translation:
      case I.scale:
        c = Ge;
        break;
      default:
        switch (t.itemSize) {
          case 1:
            c = _e;
            break;
          case 2:
          case 3:
          default:
            c = Ge;
            break;
        }
        break;
    }
    const l = n.interpolation !== void 0 ? Dn[n.interpolation] : ca, b = this._getArrayFromAccessor(t);
    for (let d = 0, f = i.length; d < f; d++) {
      const x = new c(
        i[d] + "." + I[s.path],
        e.array,
        b,
        l
      );
      n.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(x), r.push(x);
    }
    return r;
  }
  _getArrayFromAccessor(a) {
    let e = a.array;
    if (a.normalized) {
      const t = Fe(e.constructor), n = new Float32Array(e.length);
      for (let s = 0, r = e.length; s < r; s++)
        n[s] = e[s] * t;
      e = n;
    }
    return e;
  }
  _createCubicSplineTrackInterpolant(a) {
    a.createInterpolant = function(t) {
      const n = this instanceof Ne ? vn : pa;
      return new n(this.times, this.values, this.getValueSize() / 3, t);
    }, a.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0;
  }
}
function On(p, a, e) {
  const t = a.attributes, n = new Ba();
  if (t.POSITION !== void 0) {
    const o = e.json.accessors[t.POSITION], i = o.min, c = o.max;
    if (i !== void 0 && c !== void 0) {
      if (n.set(
        new y(i[0], i[1], i[2]),
        new y(c[0], c[1], c[2])
      ), o.normalized) {
        const l = Fe($[o.componentType]);
        n.min.multiplyScalar(l), n.max.multiplyScalar(l);
      }
    } else {
      console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      return;
    }
  } else
    return;
  const s = a.targets;
  if (s !== void 0) {
    const o = new y(), i = new y();
    for (let c = 0, l = s.length; c < l; c++) {
      const b = s[c];
      if (b.POSITION !== void 0) {
        const d = e.json.accessors[b.POSITION], f = d.min, x = d.max;
        if (f !== void 0 && x !== void 0) {
          if (i.setX(Math.max(Math.abs(f[0]), Math.abs(x[0]))), i.setY(Math.max(Math.abs(f[1]), Math.abs(x[1]))), i.setZ(Math.max(Math.abs(f[2]), Math.abs(x[2]))), d.normalized) {
            const R = Fe($[d.componentType]);
            i.multiplyScalar(R);
          }
          o.max(i);
        } else
          console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      }
    }
    n.expandByVector(o);
  }
  p.boundingBox = n;
  const r = new Ja();
  n.getCenter(r.center), r.radius = n.min.distanceTo(n.max) / 2, p.boundingSphere = r;
}
function Je(p, a, e) {
  const t = a.attributes, n = [];
  function s(r, o) {
    return e.getDependency("accessor", r).then(function(i) {
      p.setAttribute(o, i);
    });
  }
  for (const r in t) {
    const o = Te[r] || r.toLowerCase();
    o in p.attributes || n.push(s(t[r], o));
  }
  if (a.indices !== void 0 && !p.index) {
    const r = e.getDependency("accessor", a.indices).then(function(o) {
      p.setIndex(o);
    });
    n.push(r);
  }
  return ze.workingColorSpace !== z && "COLOR_0" in t && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ze.workingColorSpace}" not supported.`), G(p, a), On(p, a, e), Promise.all(n).then(function() {
    return a.targets !== void 0 ? Ln(p, a.targets, e) : p;
  });
}
var Gn = (function() {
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
  ]), t = new Uint8Array([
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
  var n = WebAssembly.validate(e) ? o(a) : o(p), s, r = WebAssembly.instantiate(n, {}).then(function(g) {
    s = g.instance, s.exports.__wasm_call_ctors();
  });
  function o(g) {
    for (var u = new Uint8Array(g.length), m = 0; m < g.length; ++m) {
      var h = g.charCodeAt(m);
      u[m] = h > 96 ? h - 97 : h > 64 ? h - 39 : h + 4;
    }
    for (var E = 0, m = 0; m < g.length; ++m)
      u[E++] = u[m] < 60 ? t[u[m]] : (u[m] - 60) * 64 + u[++m];
    return u.buffer.slice(0, E);
  }
  function i(g, u, m, h, E, F, A) {
    var S = g.exports.sbrk, M = h + 3 & -4, D = S(M * E), q = S(F.length), C = new Uint8Array(g.exports.memory.buffer);
    C.set(F, q);
    var O = u(D, h, E, q, F.length);
    if (O == 0 && A && A(D, M, E), m.set(C.subarray(D, D + h * E)), S(D - S(0)), O != 0)
      throw new Error("Malformed buffer data: " + O);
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
  function f(g) {
    var u = {
      object: new Worker(g),
      pending: 0,
      requests: {}
    };
    return u.object.onmessage = function(m) {
      var h = m.data;
      u.pending -= h.count, u.requests[h.id][h.action](h.value), delete u.requests[h.id];
    }, u;
  }
  function x(g) {
    for (var u = "self.ready = WebAssembly.instantiate(new Uint8Array([" + new Uint8Array(n) + "]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = " + k.name + ";" + i.toString() + k.toString(), m = new Blob([u], { type: "text/javascript" }), h = URL.createObjectURL(m), E = b.length; E < g; ++E)
      b[E] = f(h);
    for (var E = g; E < b.length; ++E)
      b[E].object.postMessage({});
    b.length = g, URL.revokeObjectURL(h);
  }
  function R(g, u, m, h, E) {
    for (var F = b[0], A = 1; A < b.length; ++A)
      b[A].pending < F.pending && (F = b[A]);
    return new Promise(function(S, M) {
      var D = new Uint8Array(m), q = ++d;
      F.pending += g, F.requests[q] = { resolve: S, reject: M }, F.object.postMessage({ id: q, count: g, size: u, source: D, mode: h, filter: E }, [D.buffer]);
    });
  }
  function k(g) {
    var u = g.data;
    if (!u.id)
      return self.close();
    self.ready.then(function(m) {
      try {
        var h = new Uint8Array(u.count * u.size);
        i(m, m.exports[u.mode], h, u.count, u.size, u.source, m.exports[u.filter]), self.postMessage({ id: u.id, count: u.count, action: "resolve", value: h }, [h.buffer]);
      } catch (E) {
        self.postMessage({ id: u.id, count: u.count, action: "reject", value: E });
      }
    });
  }
  return {
    ready: r,
    supported: !0,
    useWorkers: function(g) {
      x(g);
    },
    decodeVertexBuffer: function(g, u, m, h, E) {
      i(s, s.exports.meshopt_decodeVertexBuffer, g, u, m, h, s.exports[c[E]]);
    },
    decodeIndexBuffer: function(g, u, m, h) {
      i(s, s.exports.meshopt_decodeIndexBuffer, g, u, m, h);
    },
    decodeIndexSequence: function(g, u, m, h) {
      i(s, s.exports.meshopt_decodeIndexSequence, g, u, m, h);
    },
    decodeGltfBuffer: function(g, u, m, h, E, F) {
      i(s, s.exports[l[E]], g, u, m, h, s.exports[c[F]]);
    },
    decodeGltfBufferAsync: function(g, u, m, h, E) {
      return b.length > 0 ? R(g, u, m, l[h], c[E]) : r.then(function() {
        var F = new Uint8Array(g * u);
        return i(s, s.exports[l[h]], F, g, u, m, s.exports[c[E]]), F;
      });
    }
  };
})();
const _n = [
  { id: "living", name: "Living room", anchor: [-4.5, 0.4, 2.4], intro: "Soft forms, quiet light.", products: ["cloud-sofa", "dome-lamp", "travertine-side-table"], spots: [["cloud-sofa", 36, 57], ["dome-lamp", 17, 49], ["travertine-side-table", 20, 72]] },
  { id: "dining", name: "Dining room", anchor: [-0.1, 0.4, 0.4], intro: "A place to gather.", products: ["arc-dining-table", "halo-pendant", "cove-dining-chair"], spots: [["arc-dining-table", 49, 64], ["halo-pendant", 53, 21], ["cove-dining-chair", 20, 77]] },
  { id: "bedroom", name: "Bedroom", anchor: [3.8, 0.4, -2.6], intro: "An evening ritual.", products: ["linen-bed", "dome-lamp", "travertine-side-table"], spots: [["linen-bed", 48, 62], ["dome-lamp", 73, 56], ["travertine-side-table", 67, 71]] },
  { id: "terrace", name: "Terrace", anchor: [6, 0.3, 2.5], intro: "Life in the open air.", products: ["olive-lounge-chair"], spots: [["olive-lounge-chair", 70, 72]] }
], Ve = new Map(_n.map(({ id: p, anchor: a }) => [p, new y(...a)])), Nn = [[-4.7, 2, 2.4], [-0.15, 2.1, 0.25], [4.9, 1.6, -2.7], [6.2, 1.4, 2.8]], zn = {
  living: { eye: [-4.14, 1.44, 4.1], look: [-4.8, 0.93, 1.45] },
  dining: { eye: [1.53, 1.46, 2.63], look: [-0.42, 1.06, -0.72] },
  bedroom: { eye: [5.88, 1.39, -0.73], look: [4.56, 1.04, -3.51] },
  terrace: { eye: [6.57, 1.47, 4.24], look: [5.41, 1.13, 0.92] }
}, We = {
  day: { exposure: 1.19, bake: 1.19, fill: 1.18, practical: 4.2 },
  dusk: { exposure: 1.02, bake: 1.11, fill: 0.96, practical: 9.5 },
  night: { exposure: 0.86, bake: 0.53, fill: 0.46, practical: 19 }
};
async function In(p, a, e, t) {
  const s = matchMedia("(max-width: 760px), (pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) < 6 || (navigator.deviceMemory ?? 8) < 4, r = s ? 14e5 : 3e6, o = new Va({ alpha: !0, antialias: !0, powerPreference: "high-performance" });
  o.setClearColor(0, 0), o.toneMapping = Wa, o.toneMappingExposure = 1.02, o.shadowMap.enabled = !0, o.shadowMap.type = Xa, o.shadowMap.autoUpdate = !1, o.shadowMap.needsUpdate = !0, o.domElement.setAttribute("aria-hidden", "true");
  let i;
  try {
    i = (await new nn().setMeshoptDecoder(Gn).loadAsync(a)).scene;
  } catch (T) {
    throw o.dispose(), o.forceContextLoss(), T;
  }
  p.append(o.domElement);
  const c = new Ya(), l = new en(), b = new Qa(o), d = b.fromScene(l, 0.022, 0.1, 60, { size: s ? 32 : 64 });
  c.environment = d.texture, c.environmentIntensity = 0.34, l.dispose(), b.dispose();
  const f = new oa(-10, 10, 6, -6, 0.1, 90), x = new ra(50, 1, 0.04, 90), R = new Za(26, 1.01, -0.47), k = R.clone(), g = new y(0, 0.48, 0), u = g.clone(), m = new y(), h = new $e(16768956, 1.65);
  h.position.set(-5, 8, 10), h.castShadow = !0, h.shadow.mapSize.setScalar(s ? 768 : 1536), h.shadow.camera.left = -11, h.shadow.camera.right = 11, h.shadow.camera.top = 9, h.shadow.camera.bottom = -9, h.shadow.normalBias = 0.035, h.shadow.bias = -2e-4;
  const E = /* @__PURE__ */ new Set();
  i.traverse((T) => {
    if (!T.isMesh) return;
    const j = T.material, L = j.name.endsWith("[Baked]") && j.emissiveMap;
    T.castShadow = !j.transparent, T.receiveShadow = !L, L ? (E.add(j), j.emissiveIntensity = 1.11, j.onBeforeCompile = (N) => {
      N.fragmentShader = N.fragmentShader.replace("#include <emissivemap_fragment>", `
            #include <emissivemap_fragment>
            totalEmissiveRadiance *= diffuseColor.rgb;
          `).replace("#include <lights_fragment_end>", `
            #include <lights_fragment_end>
            reflectedLight.directDiffuse *= 0.10;
            reflectedLight.indirectDiffuse *= 0.16;
          `);
    }, j.customProgramCacheKey = () => "maison-diffuse-lightmap") : j.name.startsWith("Olive leaf") && (j.side = ia);
  }), o.shadowMap.enabled = !E.size;
  const F = new $a(11453928, 4797732, 0.96);
  c.add(i, h, F);
  const A = Nn.map((T) => {
    const j = new Ze(16758380, 9.5, 4.1);
    return j.position.set(...T), c.add(j), j;
  });
  let S = 0, M = 0, D, q = 1, C = 1, O = 1, W = 0, se = 0, ie = 1, de, fe = !1, re = !1, X = !1;
  function Ae(T) {
    Math.abs(o.getPixelRatio() - T) < 0.06 || (o.setPixelRatio(T), o.setSize(q, C, !1));
  }
  function he() {
    fe = !0, clearTimeout(de), de = setTimeout(() => {
      fe = !1, se = W = 0, Ae(ie), U();
    }, 150);
  }
  function ve(T) {
    if (S = 0, !(X || !p.clientWidth || !p.clientHeight)) {
      if (f.position.setFromSpherical(k).add(u), f.lookAt(u), f.zoom = O, f.updateProjectionMatrix(), o.render(c, re ? x : f), fe && se) {
        const j = T - se;
        W = j > 29 && j < 90 ? W + 1 : Math.max(0, W - 1), W >= 4 && (Ae(Math.max(0.85, ie * 0.74)), W = 0);
      }
      se = T, e(Array.from(Ve, ([j, L]) => (m.copy(L).project(f), { id: j, x: (m.x + 1) * 50, y: (1 - m.y) * 50 })));
    }
  }
  function U() {
    !S && !X && (S = requestAnimationFrame(ve));
  }
  function De() {
    if (!p.clientWidth || !p.clientHeight || X) return;
    q = p.clientWidth, C = p.clientHeight;
    const T = q / C;
    x.aspect = T, x.updateProjectionMatrix(), ie = Math.min(devicePixelRatio, 2.35, Math.sqrt(r / (q * C))), o.setPixelRatio(ie);
    const j = Math.max(9.62, T * 5.85);
    f.left = -j, f.right = j, f.top = j / T, f.bottom = -f.top, o.setSize(q, C, !1), U();
  }
  function Se(T) {
    T.preventDefault(), t();
  }
  const Le = new ResizeObserver(De);
  Le.observe(p), o.domElement.addEventListener("webglcontextlost", Se), De();
  function oe() {
    cancelAnimationFrame(M), D == null || D(), D = void 0;
  }
  return {
    redraw: U,
    rotate(T, j) {
      he(), k.theta -= T * 6e-3, k.phi = Z.clamp(k.phi - j * 5e-3, 0.43, 1.26), U();
    },
    zoom(T) {
      he(), O = Z.clamp(O * Math.exp(-T * 11e-4), 0.76, 1.65), U();
    },
    reset() {
      oe(), re = !1, u.copy(g), k.copy(R), O = 1, U();
    },
    setTimeOfDay(T) {
      const j = We[T] || We.dusk;
      o.toneMappingExposure = j.exposure, F.intensity = j.fill;
      for (const L of E) L.emissiveIntensity = j.bake;
      for (const L of A) L.intensity = j.practical;
      U();
    },
    flyTo(T, j) {
      const L = Ve.get(T), N = zn[T];
      if (!L || !N || !j || X) return Promise.resolve();
      oe(), re = !1;
      const Y = u.clone(), ce = O, P = performance.now(), H = new y(...N.eye), da = new y(...N.look), fa = new y().setFromSpherical(k).add(L), Me = new y(), be = 0.36, qe = 1.62, ha = Z.radToDeg(2 * Math.atan(f.top / (qe * k.radius)));
      return new Promise((Pe) => {
        D = Pe;
        function ye(Ke) {
          if (X) {
            Pe();
            return;
          }
          const le = Math.min(1, (Ke - P) / j);
          if (le < be) {
            const B = le / be, Q = B * B * (3 - 2 * B);
            u.lerpVectors(Y, L, Q), O = Z.lerp(ce, qe, Q);
          } else {
            const B = (le - be) / (1 - be), Q = B * B * (3 - 2 * B);
            re = !0, x.position.lerpVectors(fa, H, Q), Me.lerpVectors(L, da, Q), x.lookAt(Me), x.fov = Z.lerp(ha, 51, Q), x.updateProjectionMatrix();
          }
          he(), ve(Ke), le < 1 ? M = requestAnimationFrame(ye) : oe();
        }
        M = requestAnimationFrame(ye);
      });
    },
    destroy() {
      var N, Y, ce;
      X = !0, clearTimeout(de), oe(), d.dispose(), (N = h.shadow.map) == null || N.dispose(), cancelAnimationFrame(S), Le.disconnect();
      const T = /* @__PURE__ */ new Set(), j = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Set();
      i.traverse((P) => {
        if (P.geometry && T.add(P.geometry), P.material) for (const H of [P.material].flat()) j.add(H);
      });
      for (const P of j) {
        for (const H of Object.values(P)) H != null && H.isTexture && L.add(H);
        P.dispose();
      }
      for (const P of L)
        (ce = (Y = P.image) == null ? void 0 : Y.close) == null || ce.call(Y), P.dispose();
      for (const P of T) P.dispose();
      o.domElement.removeEventListener("webglcontextlost", Se), o.domElement.remove(), o.dispose(), o.forceContextLoss();
    }
  };
}
export {
  In as createViewer
};
