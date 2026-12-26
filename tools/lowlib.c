// helpers for the low-poly tools: rasterising a triangle mesh to a height grid, ambient occlusion of small models
// gcc -O3 -march=native -ffast-math -shared -fPIC -o lowlib.so lowlib.c -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
static inline float mn(float a,float b){return a<b?a:b;} static inline float mx(float a,float b){return a>b?a:b;}
/* heights of a mesh (x,y,z per vertex) on an n*n grid starting at x0 with the given cell; id = triangle, untouched cells keep their value */
void raster(const float*v,const int*t,int nt,float*g,int*id,int n,float x0,float cell){
  for(int k=0;k<nt;k++){const float*a=v+3*t[3*k],*b=v+3*t[3*k+1],*c=v+3*t[3*k+2];
    float ax=(a[0]-x0)/cell,az=(a[2]-x0)/cell,bx=(b[0]-x0)/cell,bz=(b[2]-x0)/cell,cx=(c[0]-x0)/cell,cz=(c[2]-x0)/cell;
    float d=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(fabsf(d)<1e-7f)continue;float inv=1.f/d;
    int i0=(int)ceilf(mn(ax,mn(bx,cx))-1e-4f),i1=(int)floorf(mx(ax,mx(bx,cx))+1e-4f),j0=(int)ceilf(mn(az,mn(bz,cz))-1e-4f),j1=(int)floorf(mx(az,mx(bz,cz))+1e-4f);
    if(i0<0)i0=0;if(j0<0)j0=0;if(i1>n-1)i1=n-1;if(j1>n-1)j1=n-1;
    for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){float px=i-ax,pz=j-az;float u=(px*(cz-az)-(cx-ax)*pz)*inv,w=((bx-ax)*pz-px*(bz-az))*inv;if(u<-1e-3f||w<-1e-3f||u+w>1.001f)continue;g[j*n+i]=a[1]+(b[1]-a[1])*u+(c[1]-a[1])*w;if(id)id[j*n+i]=k;}
  }}
/* does a ray hit any triangle closer than max */
static int hit(const float*T,const float*bb,int nt,const float*o,const float*d,float max){
  for(int k=0;k<nt;k+=8){ /* boxes of eight triangles */ const float*B=bb+6*(k/8);float t0=0,t1=max;int out=0;for(int a=0;a<3;a++){float iv=1.f/(fabsf(d[a])<1e-9f?1e-9f:d[a]),p=(B[a]-o[a])*iv,q=(B[a+3]-o[a])*iv;if(p>q){float s=p;p=q;q=s;}if(p>t0)t0=p;if(q<t1)t1=q;if(t0>t1){out=1;break;}}if(out)continue;
    int e=k+8>nt?nt:k+8;for(int m=k;m<e;m++){const float*q=T+9*m;float e1x=q[3],e1y=q[4],e1z=q[5],e2x=q[6],e2y=q[7],e2z=q[8];float px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(fabsf(det)<1e-10f)continue;float iv=1.f/det,tx=o[0]-q[0],ty=o[1]-q[1],tz=o[2]-q[2],u=(tx*px+ty*py+tz*pz)*iv;if(u<0||u>1)continue;float qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*iv;if(v<0||u+v>1)continue;float t=(e2x*qx+e2y*qy+e2z*qz)*iv;if(t>1e-4f&&t<max)return 1;}}
  return 0;}
/* P: points, N: normals (n of each), T: triangles as nine floats; ground = height of a floor or -1e9; out = 0..1 openness, near hits darken more */
void ao(const float*P,const float*N,int n,const float*tri,int nt,int rays,float dist,float ground,float*out){
  float*T=malloc(sizeof(float)*9*(nt+1));float*bb=malloc(sizeof(float)*6*(nt/8+2));for(int k=0;k<nt;k++){const float*q=tri+9*k;for(int a=0;a<3;a++){T[9*k+a]=q[a];T[9*k+3+a]=q[3+a]-q[a];T[9*k+6+a]=q[6+a]-q[a];}}
  for(int b=0;b*8<nt;b++){float*B=bb+6*b;for(int a=0;a<3;a++){B[a]=1e9;B[a+3]=-1e9;}int e=b*8+8>nt?nt:b*8+8;for(int m=b*8;m<e;m++)for(int c=0;c<3;c++)for(int a=0;a<3;a++){float x=tri[9*m+3*c+a];B[a]=mn(B[a],x-1e-4f);B[a+3]=mx(B[a+3],x+1e-4f);}}
  for(int i=0;i<n;i++){const float*nn=N+3*i;float o[3]={P[3*i]+nn[0]*.012f,P[3*i+1]+nn[1]*.012f,P[3*i+2]+nn[2]*.012f};float up[3]={0,1,0};if(fabsf(nn[1])>.9f){up[0]=1;up[1]=0;}float u[3]={up[1]*nn[2]-up[2]*nn[1],up[2]*nn[0]-up[0]*nn[2],up[0]*nn[1]-up[1]*nn[0]};float l=1.f/sqrtf(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);u[0]*=l;u[1]*=l;u[2]*=l;float w[3]={nn[1]*u[2]-nn[2]*u[1],nn[2]*u[0]-nn[0]*u[2],nn[0]*u[1]-nn[1]*u[0]};
    float s=0,W=0;for(int r=0;r<rays;r++){float a=(r+.5f)/rays,ph=r*2.39996323f,cz=sqrtf(1.f-a*.985f),sz=sqrtf(1.f-cz*cz),x=cosf(ph)*sz,y=sinf(ph)*sz;float d[3]={u[0]*x+w[0]*y+nn[0]*cz,u[1]*x+w[1]*y+nn[1]*cz,u[2]*x+w[2]*y+nn[2]*cz};float mt=dist;int h=0;if(ground>-1e8f&&d[1]<-1e-4f){float t=(ground-o[1])/d[1];if(t>0&&t<mt){h=1;}}
      float k=1;if(h)k=.45f;if(hit(T,bb,nt,o,d,dist*.33f))k=0;else if(hit(T,bb,nt,o,d,dist))k=mn(k,.45f);s+=k;W+=1;}
    out[i]=s/W;}
  free(T);free(bb);}
