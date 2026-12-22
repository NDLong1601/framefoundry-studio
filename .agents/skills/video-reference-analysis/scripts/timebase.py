"""Shared nearest-frame lookup. Break mathematical ties towards the later frame."""
from bisect import bisect_left
import math

def nearest(ts,t,end):
    if len(ts)==0 or not 0<=t<end:raise ValueError(f'Outside movie: {t}')
    i=bisect_left(ts,t)
    if i==0 or i==len(ts):return min(i,len(ts)-1)
    a,b=t-ts[i-1],ts[i]-t
    return i if b<a or math.isclose(a,b,rel_tol=0,abs_tol=1e-10) else i-1
