"""Aligns the light versions of the other places to their dark photos, keeps the lamp out of the sky, writes web photos and water masks."""
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
W,H=2720,1530; w,h=1360,765
rd=lambda n: cv2.imread(f'src/{n}.jpg')
g=lambda im: cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)).astype('float32')
def align(base,im,top):
    a=g(cv2.resize(base,(w,h),interpolation=cv2.INTER_AREA)); b=g(cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA))
    m=np.zeros((h,w),'uint8'); m[int(top*h):]=255
    M=np.eye(2,3,dtype='float32'); cc,M=cv2.findTransformECC(a,b,M,cv2.MOTION_AFFINE,(3,60,1e-5),m,5); M[:,2]*=2
    out=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    A,B=g(base),g(out); s=128; sh=[]
    for x,y in [(.12,.75),(.88,.75),(.5,.75),(.3,.6),(.75,.6)]:
        cx,cy=int(x*W),int(y*H); d=cv2.phaseCorrelate(A[cy-s:cy+s,cx-s:cx+s],B[cy-s:cy+s,cx-s:cx+s],cv2.createHanningWindow((2*s,2*s),cv2.CV_32F))[0]; sh.append(round(float(np.hypot(*d)),2))
    return out,round(float(cc),3),sh
def save(n,im):
    for px in (2560,1440): cv2.imwrite(f'img/{n}-{px}.webp',cv2.resize(im,(px,round(px*H/W)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,85])
def ground(top):       # 0 in the sky, 1 on the ground
    return np.clip((np.arange(H)/H-top)/.035,0,1)[:,None,None].astype('float32')
def pairs(n,top):
    d=rd(n+'-dark'); l,cc,sh=align(d,rd(n+'-lit'),top+.02); k=ground(top)
    l=np.clip(d*(1-k)+l*k,0,255).astype('uint8'); save(n+'-dark',d); save(n+'-lit',l); return n,cc,sh
def field():
    d=rd('field-dark'); r=[]
    for n in ('day','dusk'):
        im,cc,sh=align(d,rd('field-'+n),.42); save('field-'+n,im); r.append((n,cc,sh))
    # the light of the drones: the same night photo, brighter where they stand above the grass
    y,x=np.mgrid[0:H,0:W].astype('float32'); pool=np.exp(-((x/W-.5)/.30)**2-((y/H-.66)/.15)**2)[...,None]*ground(.525)
    save('field-lit',np.clip(d.astype('float32')*(1+(np.array([1.5,1.75,1.8],'float32'))*pool),0,255).astype('uint8')); save('field-dark',d); return r
def P(m,pts,v,sx,sy,ox,oy): cv2.fillPoly(m,[np.array([((x-ox)/sx*w,(y-oy)/sy*h) for x,y in pts],'int32')],v)
def masks():
    q=(1023,575,146,82)
    m=np.zeros((h,w),'uint8'); m[int(.541*h):int(.750*h)]=255
    for x0,x1,y0 in ((.0,.16,.705),(.885,1,.705)): m[int(y0*h):,int(x0*w):int(x1*w)]=0
    m=cv2.GaussianBlur(m,(0,0),1.2); cv2.imwrite('img/river-mask.png',np.dstack([m*0,m*0,m]))
    m=np.zeros((h,w),'uint8'); m[int(.503*h):]=255
    P(m,[(146,512),(270,480),(270,474),(386,477),(386,490),(377,496),(377,526),(365,526),(365,500),(266,543),(266,574),(246,574),(246,551),(146,588)],0,*q)
    P(m,[(319,485),(318,465),(322,449),(331,441),(331,425),(340,419),(350,425),(350,441),(357,452),(359,470),(368,482)],0,*q)
    P(m,[(832,470),(846,465),(905,482),(980,505),(1113,551),(1081,601),(975,607),(880,542),(848,502)],0,*q)
    P(m,[(895,532),(896,500),(904,486),(909,465),(918,457),(931,461),(939,480),(941,470),(946,455),(955,452),(964,460),(964,475),(976,492),(978,532)],0,*q)
    m=cv2.GaussianBlur(m,(0,0),1.); cv2.imwrite('img/boat-mask.png',np.dstack([m*0,m*0,m]))
if __name__=='__main__':
    cv2.setNumThreads(2); masks()
    with ThreadPoolExecutor(3) as ex:
        a=[ex.submit(pairs,*x) for x in (('river',.47),('farm',.51),('snow',.535),('boat',.485))]+[ex.submit(field)]
        for f in a: print(f.result())
    sh=[]
    for n in ('river','farm','snow','boat','field'):
        d=cv2.resize(cv2.imread(f'img/{n}-dark-1440.webp'),(640,360)); l=cv2.resize(cv2.imread(f'img/{n}-lit-1440.webp'),(640,360)); v=np.clip(d.astype('float32')*1.6,0,255)
        try: v[...,2]=np.clip(v[...,2]+cv2.resize(cv2.imread(f'img/{n}-mask.png'),(640,360))[...,2]*.5,0,255)
        except Exception: pass
        sh.append(np.hstack([v.astype('uint8'),np.clip(l*1.3,0,255).astype('uint8')]))
    cv2.imwrite('src/_c.jpg',np.vstack(sh))
