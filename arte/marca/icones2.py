from nova import *
import re
def cam(s,q=24):
    t=re.findall(r'[MCLz]|-?[\d.]+',s);o=[];i=0;op=None;c=None
    while i<len(t):
        if t[i] in'MCLz':op=t[i];i+=1
        if op=='z':continue
        if op in'ML':c=(float(t[i]),float(t[i+1]));i+=2;o.append(c)
        else:
            p=[(float(t[i+k]),float(t[i+k+1])) for k in(0,2,4)];i+=6;o+=cub(c,*p,q=q)[1:];c=p[-1]
    return o
def dobra(p,cur):
    """entorta o peixe: cur>0 arqueia as pontas para baixo."""
    if not cur:return p
    R=1000/cur;o=[]
    for x,y in p:
        a=(x-500)/R;r=R-(y-293);o.append((500+r*math.sin(a),293+R-r*math.cos(a)))
    return o

