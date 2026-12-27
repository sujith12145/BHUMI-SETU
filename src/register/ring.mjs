function orientation([ax,ay], [bx,by], [cx,cy]) {
  return Math.sign((bx-ax)*(cy-ay) - (by-ay)*(cx-ax))
}

function crossing(a,b,c,d) {
  for (const dim of [0,1]) {
    if (Math.max(a[dim],b[dim]) < Math.min(c[dim],d[dim]) ||
        Math.max(c[dim],d[dim]) < Math.min(a[dim],b[dim])) return false
  }
  return orientation(a,b,c)*orientation(a,b,d)<=0 && orientation(c,d,a)*orientation(c,d,b)<=0
}

// Bound complexity before checking all non-adjacent edge pairs. No tile or geocoding calls.
export function simpleRing(points) {
  if (!Array.isArray(points) || points.length<4 || points.length>256) return false
  if (!points.every(p => Array.isArray(p) && p.length===2 && p.every(Number.isFinite)
    && Math.abs(p[0])<=180 && Math.abs(p[1])<=90)) return false
  const n=points.length-1
  if (points[0][0]!==points[n][0] || points[0][1]!==points[n][1]) return false
  let twiceArea=0
  for (let i=0;i<n;i++){
    const a=points[i],b=points[i+1],c=points[(i+2)%n]
    if ((a[0]===b[0] && a[1]===b[1]) || Math.abs(a[0]-b[0])>180) return false
    if (orientation(a,b,c)===0 && (b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])<0) return false
    twiceArea+=(a[0]-points[0][0])*(b[1]-points[0][1])-(a[1]-points[0][1])*(b[0]-points[0][0])
    for (let j=i+2;j<n;j++){
      if (i===0 && j===n-1) continue
      if (crossing(a,b,points[j],points[j+1])) return false
    }
  }
  return Math.abs(twiceArea)>1e-15
}

