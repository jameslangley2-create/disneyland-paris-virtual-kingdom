"""Pack Blender-reduced hairstyle geometry into compact gzip/varint assets.
The indexed sculpt is quantized to 1/12000 local units, vertices ordered
by triangle first use, positions/indices delta coded, UV and neutral
pigment quantized to 8 bits. Native browser DecompressionStream decodes
the trusted, static payload. No third-party dependency or external URLs.
Usage: python models/guest/pack-portrait-bake.py source_folder out_folder [styles...]
"""
import base64,gzip,json,sys,pathlib
source=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
styles=sys.argv[3:] or ['classic','curly','side-part','long','layered-waves','long-curls','bob','curly-bob','ponytail','taper-fade','textured-crop','slick-back']
def varint(buf,n):
    while n>=128:
        buf.append((n&127)|128);n>>=7
    buf.append(n)
def zig(n):return n*2 if n>=0 else -n*2-1
for style in styles:
    for mode in ['desktop','compact']:
        q=json.loads((source/f'{style}-{mode}.json').read_text())
        p,i,uv,c=q['positions'],q['indices'],q['uvs'],q['colors'];n=len(p)//3
        assert n<65535 and len(uv)==n*2 and len(c)==n*4
        used=[];mapping={};ix=[]
        for j in i:
            if j not in mapping:mapping[j]=len(used);used.append(j)
            ix.append(mapping[j])
        n=len(used)
        payload=bytearray();prev=[0,0,0]
        for j in used:
            for axis in range(3):
                x=max(-32768,min(32767,round(p[3*j+axis]*12000)));varint(payload,zig(x-prev[axis]));prev[axis]=x
        for j in used:payload += bytes([max(0,min(255,round(x*255))) for x in uv[2*j:2*j+2]])
        for j in used:payload.append(max(0,min(255,round(sum(c[j*4:j*4+3])/3*225))))
        prev=0
        for j in ix:varint(payload,zig(j-prev));prev=j
        packed=gzip.compress(payload,compresslevel=9,mtime=0)
        asset={'vertices':n,'indices':len(ix),'bytes':len(payload),'data':base64.b64encode(packed).decode()}
        dest=out/f'{style}-{mode}.js'
        dest.write_text("// Blender sculpt-fused and decimated original hair volumes. Generated; edit author source.\nexport default "+json.dumps(asset,separators=(',',':'))+";\n")
        print(style,mode,dest.stat().st_size,'bytes')
