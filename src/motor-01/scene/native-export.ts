import * as T from 'three';
import { decompress } from 'three/addons/utils/WebGLTextureUtils.js';
import type { CaptureFormat } from './viewer';

function nativeGeometry(geometry:T.BufferGeometry) {
  const names=['position','normal','tangent'];
  let result=geometry;
  for(const name of names) {
    const attr=geometry.getAttribute(name);
    if(!attr || attr.array instanceof Float32Array && !attr.normalized)continue;
    if(result===geometry)result=geometry.clone();
    const values=new Float32Array(attr.count*attr.itemSize);
    for(let i=0;i<attr.count;i++){
      values[i*attr.itemSize]=attr.getX(i);
      values[i*attr.itemSize+1]=attr.getY(i);
      values[i*attr.itemSize+2]=attr.getZ(i);
      if(attr.itemSize>3)values[i*attr.itemSize+3]=attr.getW(i);
    }
    result.setAttribute(name,new T.BufferAttribute(values,attr.itemSize));
  }
  return result;
}

export async function exportVehicle(root:T.Object3D,format:CaptureFormat,_renderer:T.WebGLRenderer) {
  const scratch=new T.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});
  scratch.toneMapping=T.NoToneMapping;
  const textures=new Map<T.Texture,T.Texture>();
  const materials=new Map<T.Material,T.Material>();
  const geometries=new Set<T.BufferGeometry>();
  root.traverse(object=>{
    if(!(object instanceof T.Mesh))return;
    const originals=Array.isArray(object.material)?object.material:[object.material];
    const converted=originals.map(source=>{
      const cached=materials.get(source);
      if(cached)return cached;
      const material=source.clone();
      for(const [key,value] of Object.entries(material)) {
        if(value instanceof T.CompressedTexture) {
          let map=textures.get(value);
          if(!map) {
            map=decompress(value,512,scratch);
            map.offset.copy(value.offset);map.repeat.copy(value.repeat);map.rotation=value.rotation;
            map.center.copy(value.center);map.channel=value.channel;
            textures.set(value,map);
          }
          Object.assign(material,{[key]:map});
        }
      }
      if(material instanceof T.MeshPhysicalMaterial && material.transmission>.25) {
        material.transmission=0;
        material.transparent=true;
        material.opacity=.34;
        material.depthWrite=false;
      }
      materials.set(source,material);return material;
    });
    object.material=Array.isArray(object.material)?converted:converted[0];
    const compatible=nativeGeometry(object.geometry);
    if(compatible!==object.geometry)geometries.add(compatible);
    object.geometry=compatible;
  });
  const scene=new T.Scene();scene.add(root);
  try {
    if(format==='usdz') {
      const {USDZExporter}=await import('three/addons/exporters/USDZExporter.js');
      return new Blob([await new USDZExporter().parseAsync(scene,{quickLookCompatible:true,maxTextureSize:512})],{type:'model/vnd.usdz+zip'});
    }
    const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
    const buffer=await new GLTFExporter().parseAsync(scene,{binary:true,maxTextureSize:512});
    return new Blob([buffer as ArrayBuffer],{type:'model/gltf-binary'});
  } finally {
    for(const map of textures.values())map.dispose();
    for(const material of materials.values())material.dispose();
    for(const geometry of geometries)geometry.dispose();
    scratch.dispose();scratch.forceContextLoss();
  }
}
