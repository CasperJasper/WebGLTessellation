//
// fill in code that creates the triangles for a cube with dimensions 1x1x1
// on each side (and the origin in the center of the cube). with an equal
// number of subdivisions along each cube face as given by the parameter
//subdivisions
//
function makeCube (subdivisions)  {
    if (subdivisions < 1) subdivisions = 1;
    var step = 1.0 / subdivisions;
    
    // define face coordinate frames: center, right vector, up vector
    var faces = [
        { center: [0,0, 0.5], right: [1,0,0],    up: [0,1,0] },   // front (+Z)
        { center: [0,0,-0.5], right: [-1,0,0],   up: [0,1,0] },   // back (-Z)
        { center: [0.5,0,0],  right: [0,0,-1],   up: [0,1,0] },   // right (+X)
        { center: [-0.5,0,0], right: [0,0,1],    up: [0,1,0] },   // left (-X)
        { center: [0,0.5,0],  right: [1,0,0],    up: [0,0,-1] },  // top (+Y)
        { center: [0,-0.5,0], right: [1,0,0],    up: [0,0,1] }    // bottom (-Y)
    ];
    
    for (let f = 0; f < 6; f++) {
        const face = faces[f];
        for (let i = 0; i < subdivisions; i++) {
            for (let j = 0; j < subdivisions; j++) {
                // local u,v in [-0.5, +0.5]
                let u0 = (i) * step - 0.5;
                let u1 = (i + 1) * step - 0.5;
                let v0 = (j) * step - 0.5;
                let v1 = (j + 1) * step - 0.5;
                
                // four corners: lower-left, upper-left, lower-right, upper-right
                function makeVertex(u, v) {
                    return [
                        face.center[0] + u * face.right[0] + v * face.up[0],
                        face.center[1] + u * face.right[1] + v * face.up[1],
                        face.center[2] + u * face.right[2] + v * face.up[2]
                    ];
                }
                let vLL = makeVertex(u0, v0); // 0
                let vUL = makeVertex(u0, v1); // 1
                let vLR = makeVertex(u1, v0); // 2
                let vUR = makeVertex(u1, v1); // 3
                
                // Use the same triangulation for every face.
                // This relies on right/up chosen so that looking from outside the face,
                // the triangle vertices are counter-clockwise.
                addTriangle(vLL[0], vLL[1], vLL[2],
                            vLR[0], vLR[1], vLR[2],
                            vUL[0], vUL[1], vUL[2]);
                
                addTriangle(vUL[0], vUL[1], vUL[2],
                            vLR[0], vLR[1], vLR[2],
                            vUR[0], vUR[1], vUR[2]);
            }
        }
    }
}


//
// fill in code that creates the triangles for a cylinder with diameter 1
// and height of 1 (centered at the origin) with the number of subdivisions
// around the base and top of the cylinder (given by radialdivision) and
// the number of subdivisions along the surface of the cylinder given by
//heightdivision.
//
function makeCylinder (radialdivision,heightdivision){
    if (radialdivision < 3) radialdivision = 3;
    if (heightdivision < 1) heightdivision = 1;

    var radius = 0.5;
    var anglestep = (2.0 * Math.PI) / radialdivision;
    var heightstep = 1.0 / heightdivision;

    // side surface
    for (let i = 0; i < radialdivision; i++) {
        for (let j = 0; j < heightdivision; j++) {
            var angle1 = i * anglestep;
            var angle2 = (i + 1) * anglestep;
            var height1 = j * heightstep - 0.5;
            var height2 = (j + 1) * heightstep - 0.5;

            var x1 = Math.cos(angle1) * radius;
            var z1 = Math.sin(angle1) * radius;
            var x2 = Math.cos(angle2) * radius;
            var z2 = Math.sin(angle2) * radius;

            // two triangles per quad (consistent winding looking from outside)
            addTriangle(x1, height1, z1, x1, height2, z1, x2, height1, z2);
            addTriangle(x1, height2, z1, x2, height2, z2, x2, height1, z2);
        }
    }

    // top and bottom caps (cap=0 top at y=+0.5, cap=1 bottom at y=-0.5)
    for (let cap = 0; cap < 2; cap++) {
        var y = cap === 0 ? 0.5 : -0.5;
        for (let i = 0; i < radialdivision; i++) {
            var angle1 = i * anglestep;
            var angle2 = (i + 1) * anglestep;

            var x1 = Math.cos(angle1) * radius;
            var z1 = Math.sin(angle1) * radius;
            var x2 = Math.cos(angle2) * radius;
            var z2 = Math.sin(angle2) * radius;

            if (cap === 0) {
                // top cap - center, outer1, outer2 (CCW when looking from +Y)
                addTriangle(0.0, y, 0.0, x1, y, z1, x2, y, z2);
            } else {
                // bottom cap - center, outer2, outer1 (reverse order so outward normal points -Y)
                addTriangle(0.0, y, 0.0, x2, y, z2, x1, y, z1);
            }
        }
    }
}


//
// fill in code that creates the triangles for a cone with diameter 1
// and height of 1 (centered at the origin) with the number of
// subdivisions around the base of the cone (given by radialdivision)
// and the number of subdivisions along the surface of the cone
//given by heightdivision.
//
function makeCone (radialdivision, heightdivision) {
    if (radialdivision < 3) radialdivision = 3;
    if (heightdivision < 1) heightdivision = 1;

    var radius = 0.5;
    var anglestep = (2.0 * Math.PI) / radialdivision;
    var heightstep = 1.0 / heightdivision;

    // side surface (stacks from base (y=-0.5) up to tip (y=+0.5))
    for (let i = 0; i < radialdivision; i++) {
        for (let j = 0; j < heightdivision; j++) {
            var angle1 = i * anglestep;
            var angle2 = (i + 1) * anglestep;
            var height1 = j * heightstep;       // 0..1
            var height2 = (j + 1) * heightstep; // 0..1

            var currentRadius1 = radius * (1 - height1);
            var currentRadius2 = radius * (1 - height2);

            var x1 = Math.cos(angle1) * currentRadius1;
            var z1 = Math.sin(angle1) * currentRadius1;
            var x2 = Math.cos(angle2) * currentRadius1;
            var z2 = Math.sin(angle2) * currentRadius1;
            var x3 = Math.cos(angle1) * currentRadius2;
            var z3 = Math.sin(angle1) * currentRadius2;
            var x4 = Math.cos(angle2) * currentRadius2;
            var z4 = Math.sin(angle2) * currentRadius2;

            var y1 = height1 - 0.5;
            var y2 = height2 - 0.5;

            if (j === heightdivision - 1) {
                // last strip meets the tip (currentRadius2 == 0)
                addTriangle(x1, y1, z1, x3, y2, z3, x2, y1, z2);
            } else {
                addTriangle(x1, y1, z1, x3, y2, z3, x4, y2, z4);
                addTriangle(x1, y1, z1, x4, y2, z4, x2, y1, z2);
            }
        }
    }

    // base cap at y = -0.5 (center first vertex with correct winding)
    for (let i = 0; i < radialdivision; i++) {
        var angle1 = i * anglestep;
        var angle2 = (i + 1) * anglestep;

        var x1 = Math.cos(angle1) * radius;
        var z1 = Math.sin(angle1) * radius;
        var x2 = Math.cos(angle2) * radius;
        var z2 = Math.sin(angle2) * radius;

        // center, outer2, outer1 to make outward normal downwards (-Y)
        addTriangle(0, -0.5, 0, x2, -0.5, z2, x1, -0.5, z1);
    }
}
    
//
// fill in code that creates the triangles for a sphere with diameter 1
// (centered at the origin) with number of slides (longitude) given by
// slices and the number of stacks (lattitude) given by stacks.
// For this function, you will implement the tessellation method based
// on spherical coordinates as described in the video (as opposed to the
//recursive subdivision method).
//
function makeSphere (slices, stacks) {
    if (slices < 3) slices = 3;
    if (stacks < 2) stacks = 2;

    const radius = 0.5;

    for (let i = 0; i < slices; i++) {
        const theta1 = (i / slices) * 2 * Math.PI;
        const theta2 = ((i + 1) / slices) * 2 * Math.PI;

        for (let j = 0; j < stacks; j++) {
            const phi1 = (j / stacks) * Math.PI;
            const phi2 = ((j + 1) / stacks) * Math.PI;

            // Four vertices of one quad
            const x1 = radius * Math.sin(phi1) * Math.cos(theta1);
            const y1 = radius * Math.cos(phi1);
            const z1 = radius * Math.sin(phi1) * Math.sin(theta1);

            const x2 = radius * Math.sin(phi1) * Math.cos(theta2);
            const y2 = radius * Math.cos(phi1);
            const z2 = radius * Math.sin(phi1) * Math.sin(theta2);

            const x3 = radius * Math.sin(phi2) * Math.cos(theta1);
            const y3 = radius * Math.cos(phi2);
            const z3 = radius * Math.sin(phi2) * Math.sin(theta1);

            const x4 = radius * Math.sin(phi2) * Math.cos(theta2);
            const y4 = radius * Math.cos(phi2);
            const z4 = radius * Math.sin(phi2) * Math.sin(theta2);

            // Skip degenerate top triangles where phi1 == 0
            if (j === 0) {
                addTriangle(x1, y1, z1, x3, y3, z3, x4, y4, z4);
                continue;
            }

            // Skip degenerate bottom triangles where phi2 == π
            if (j === stacks - 1) {
                addTriangle(x3, y3, z3, x1, y1, z1, x2, y2, z2);
                continue;
            }

            // Two triangles per quad
            addTriangle(x1, y1, z1, x3, y3, z3, x4, y4, z4);
            addTriangle(x1, y1, z1, x4, y4, z4, x2, y2, z2);
        }
    }
}


////////////////////////////////////////////////////////////////////
//
//  Do not edit below this line
//
///////////////////////////////////////////////////////////////////

function radians(degrees)
{
  var pi = Math.PI;
  return degrees * (pi/180);
}

function addTriangle (x0,y0,z0,x1,y1,z1,x2,y2,z2) {

    
    var nverts = points.length / 4;
    
    // push first vertex
    points.push(x0);  bary.push (1.0);
    points.push(y0);  bary.push (0.0);
    points.push(z0);  bary.push (0.0);
    points.push(1.0);
    indices.push(nverts);
    nverts++;
    
    // push second vertex
    points.push(x1); bary.push (0.0);
    points.push(y1); bary.push (1.0);
    points.push(z1); bary.push (0.0);
    points.push(1.0);
    indices.push(nverts);
    nverts++
    
    // push third vertex
    points.push(x2); bary.push (0.0);
    points.push(y2); bary.push (0.0);
    points.push(z2); bary.push (1.0);
    points.push(1.0);
    indices.push(nverts);
    nverts++;
}

