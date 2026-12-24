"""Aligns the two lake photos, cuts the drone, draws the mask (R lake, G tree that hides the sky)."""
import cv2, numpy as np
d=cv2.imread('src/dark.jpg'); l=cv2.imread('src/lit.jpg'); H,W=d.shape[:2]
g=lambda im: cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)).astype('float32')
M=np.eye(2,3,dtype='float32')
cc,M=cv2.findTransformECC(g(cv2.resize(d,None,fx=.5,fy=.5)),g(cv2.resize(l,None,fx=.5,fy=.5)),M,cv2.MOTION_AFFINE,(3,60,1e-5),None,5)
M[:,2]*=2; print('fit',round(float(cc),4),M.round(4).tolist())
l=cv2.warpAffine(l,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
a,b=g(d),g(l)
for (x,y) in [(.12,.8),(.9,.8),(.12,.2),(.5,.5),(.3,.85),(.8,.48)]:
    s=128; cx,cy=int(x*W),int(y*H); p=a[cy-s:cy+s,cx-s:cx+s]; q=b[cy-s:cy+s,cx-s:cx+s]
    print((x,y),'shift px',[round(v,2) for v in cv2.phaseCorrelate(p,q,cv2.createHanningWindow((2*s,2*s),cv2.CV_32F))[0]])
cv2.imwrite('src/lit-aligned.png',l)
# mask
w,h=1360,765; ds=cv2.resize(d,(w,h),interpolation=cv2.INTER_AREA); ls=cv2.resize(l,(w,h),interpolation=cv2.INTER_AREA)
lake=np.zeros((h,w),'uint8')
far=[(0,.560),(.10,.553),(.172,.548),(.18,.533),(.5,.531),(.8,.533),(1,.535)]
near=[(1,.813),(.88,.811),(.7,.808),(.6,.811),(.45,.813),(.3,.807),(.17,.803),(.05,.80),(0,.80)]
cv2.fillPoly(lake,[np.array([(x*w,y*h) for x,y in far+near],'int32')],255)
people=np.zeros((h,w),'uint8')
for cx,cy,rx,ry in [(95,569,12,14),(145,572,12,14),(179,614,11,12),(210,622,12,15),(1214,591,11,14),(1245,585,11,13),(1257,602,13,20)]:
    cv2.ellipse(people,(cx,cy),(rx,ry),0,0,360,255,-1)      # heads above the shoreline, placed by eye on the 1360 px picture
for q in [[(76,630),(76,592),(84,582),(106,582),(119,600),(119,630)],[(122,630),(122,594),(132,584),(158,584),(167,600),(167,630)],
          [(1188,630),(1188,604),(1204,601),(1226,602),(1232,612),(1233,630)],[(1232,630),(1234,600),(1244,597),(1264,612),(1268,630)]]:
    cv2.fillPoly(people,[np.array(q,'int32')],255)
lake=cv2.GaussianBlur(cv2.bitwise_and(lake,255-people),(0,0),.9)
lum=cv2.cvtColor(d,cv2.COLOR_BGR2GRAY).astype('float32')
sky=np.median(lum[:,int(.3*W):int(.5*W)],axis=1)[:,None]          # the sky at that height, away from the tree
t=np.clip((sky*.80-cv2.GaussianBlur(lum,(0,0),1.2))/(sky*.22),0,1); t[int(.60*H):]=0; t[:,int(.245*W):]=0
fall=np.clip((.60*H-np.arange(H))/(.02*H),0,1)[:,None]; t*=fall
t[int(.44*H):int(.6*H),int(.045*W):]=0
tree=(cv2.resize(t,(w,h),interpolation=cv2.INTER_AREA)*255).astype('uint8')
cv2.imwrite('img/lake-mask.png',np.dstack([np.zeros_like(lake),tree,lake]))
# photos
for n,im in (('dark',d),('lit',l)):
    for px in (2560,1440):
        cv2.imwrite(f'img/lake-{n}-{px}.webp',cv2.resize(im,(px,round(px*H/W)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86])
# drone: green out, moonlight in
s=cv2.imread('src/drone.jpg').astype('float32'); B,G,R=cv2.split(s)
al=1-np.clip((G-np.maximum(R,B)-14)/60,0,1); G2=np.minimum(G,np.maximum(R,B)*1.02)
ys,xs=np.where(al>.5); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); print('drone box',x0,x1,y0,y1)
rgba=np.dstack([B*al,G2*al,R*al,al*255])[y0-10:y1+10,x0-10:x1+10]
side=max(rgba.shape[:2]); pad=np.zeros((side,side,4),'float32'); oy=(side-rgba.shape[0])//2; ox=(side-rgba.shape[1])//2
pad[oy:oy+rgba.shape[0],ox:ox+rgba.shape[1]]=rgba
cv2.imwrite('img/drone.png',np.clip(cv2.resize(pad,(192,192),interpolation=cv2.INTER_AREA),0,255).astype('uint8'))
view=ls.astype('float32')*1.4; view[...,0]+=lake*.7; view[...,2]+=tree*.7
cv2.imwrite('src/_c.jpg',np.clip(view,0,255))
