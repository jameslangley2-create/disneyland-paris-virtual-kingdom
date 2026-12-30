import urllib.request,io,zipfile,pathlib
url='https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip'
class RangeFile(io.RawIOBase):
 def __init__(self):
  self.pos=0;self.size=280737770;self.blocks={};self.block=1024*1024
 def seekable(self):return True
 def readable(self):return True
 def tell(self):return self.pos
 def seek(self,n,whence=0):
  self.pos=(n if whence==0 else self.pos+n if whence==1 else self.size+n);return self.pos
 def read(self,n=-1):
  if n<0:n=self.size-self.pos
  n=min(n,self.size-self.pos);res=bytearray()
  while n>0:
   b=self.pos//self.block;off=self.pos%self.block
   if b not in self.blocks:
    a=b*self.block;z=min(self.size-1,a+self.block-1)
    with urllib.request.urlopen(urllib.request.Request(url,headers={'Range':f'bytes={a}-{z}'}),timeout=25) as r:
     data=r.read(z-a+2);status=r.status
    if status!=206 or len(data)!=z-a+1:raise ValueError('Range unavailable')
    self.blocks[b]=data
   data=self.blocks[b][off:off+n];res+=data;self.pos+=len(data);n-=len(data)
  return bytes(res)
z=zipfile.ZipFile(RangeFile())
names=[x for x in z.namelist() if any('/'+n+'/' in '/'+x for n in ['short01','short04','young_caucasian_male','young_caucasian_male2'])]
for f in names:print(f,z.getinfo(f).file_size,flush=True)
root=pathlib.Path('source/hair-options');root.mkdir(exist_ok=True)
for f in names:
 if f.endswith('/'):continue
 # selective download CC0 relevant files only
 path=root/pathlib.Path(f)
 path.parent.mkdir(parents=True,exist_ok=True)
 path.write_bytes(z.read(f));print('saved',f,flush=True)
