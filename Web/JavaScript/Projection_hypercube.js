document.addEventListener('DOMContentLoaded', function () {
    var board = JXG.JSXGraph.initBoard('graph1', {
        boundingbox: [-4, 4, 4, -4],
        axis: true
    });
  
function clearBoard() {
        JXG.JSXGraph.freeBoard(board);
        board = JXG.JSXGraph.initBoard('graph1', {
            boundingbox: [-4, 4, 4, -4],
            axis: true
        });
    }
    
function points(Dim, NumberOfPoints) {
      let L = [];
      for (let i = 0; i < NumberOfPoints; i++) {
          let point = [];
          for (let j = 0; j < Dim; j++) {
              point.push(Math.random() * 2 - 1); 
          }
          L.push(point);
      }
      return L;
  }
  
function dotProduct(v1, v2) {
    let res = 0;
    for (let i = 0; i < v1.length; i++) {
      res += v1[i] * v2[i];
    }
    return res;
  }
  
  
function norm(v) {
      return Math.sqrt(dotProduct(v, v));
  }
  
function scalarProduct(scalar, vector) {
      return vector.map(i => i * scalar);
  }
  
function vectorSub(v1, v2) {
      return v1.map((i, j) => i - v2[j]);
  }
  
function vectorAdd(v1, v2) {
      return v1.map((i, j) => i + v2[j]);
  }
  
function signVector(v) {
      return v.map(val => Math.sign(val));
  }
  
function calculateNorms(points) {
    return points.map(i => norm(i));
}


function gramSchmidt(A) {
      let W = scalarProduct(1 / norm(A[0]), A[0]);
      let e1 = vectorSub(A[1], scalarProduct(dotProduct(A[1], W), W));
      e1 = scalarProduct(1 / norm(e1), e1);
      let e2 = vectorSub(A[2], scalarProduct(dotProduct(A[2], W), W));
      e2 = vectorSub(e2, scalarProduct(dotProduct(e2, e1), e1));
      e2 = scalarProduct(1 / norm(e2), e2);
      return [W, e1, e2];
  }
  
function projectOnPlane(point, plan) {

      let y1 = dotProduct(point, plan[1]);
      let y2 = dotProduct(point, plan[2]);
      return [y1, y2];
  }
  


function outsideSamples(Dim, numSamples, e1, e2) {
  
      let samplesCorner = [];
      for (let i = 0; i < numSamples; i++) {

          let alpha = Math.random() * 2 - 1; 
          let beta = Math.random() * 2 - 1;
  
  
          let v = vectorAdd(scalarProduct(alpha, e1), scalarProduct(beta, e2));
  
          v = signVector(v.map(component => component / norm(v)));
  
          samplesCorner.push(v);
      }
  
      return samplesCorner;
  }
  
  
  
function generation(Dim, N, numSamples) {
    let Vect = gramSchmidt(points(Dim, Dim));
    /*
    let pointsCube = generateCubeCoordinates(Dim);
    let pointsCubeProject = pointsCube.map(point => projectOnPlane(point, Vect));
    */

    let samplesPointsCube = outsideSamples(Dim, numSamples, Vect[1], Vect[2]);
    let samplesPointsCubeProject = samplesPointsCube.map(point => projectOnPlane(point, Vect));

    let listPoints = points(Dim, N);
    let pointsProject = listPoints.map(point => projectOnPlane(point, Vect));

    clearBoard(); 

    pointsProject.forEach(function(point) {
        board.create('point', [point[0], point[1]], {fixed: true, size: 1, name: '', color: 'blue'});
    });

    samplesPointsCubeProject.forEach(function(point) {
        board.create('point', [point[0], point[1]], {fixed: true, size: 1, name: '', color: 'red'});
    });

    board.create('circle', [[0, 0], 1], {strokeWidth: 2, strokeColor: 'red'});

    board.create('circle', [[0, 0], Math.sqrt(Dim)], {strokeWidth: 2, strokeColor: 'red'});

    return listPoints
}

  
    
function InputValidation() {

    var numberOfSamples = parseInt(document.getElementById('samples').value);
    var Dim = parseInt(document.getElementById('dimension').value);
    // var NOutsideSamples = parseInt(document.getElementById('outsidesamples').value);
    
    
    if (isNaN(numberOfSamples) || numberOfSamples <= 0) {
        alert('Please enter a valid number of samples.');
        return false;
    }
    /*
    
    else if (NOutsideSamples >= Math.pow(2, Dim)) {
        alert('The number of outside samples must be less than 2^Dim.');
        return false;
    }
    
    */
    return true;
}



function createHistogram(data) {
    const graphWidth = document.getElementById('graph2').clientWidth,
          margin = { top: 20, right: 20, bottom: 40, left: 40 },
          width = graphWidth - margin.left - margin.right,
          height = 500 - margin.top - margin.bottom,
          
          svg = d3.select("#graph2").html('').append("svg")
                  .attr("width", width + margin.left + margin.right)
                  .attr("height", height + margin.top + margin.bottom)
                  .append("g")
                  .attr("transform", `translate(${margin.left}, ${margin.top})`),
          
          NumBins = parseInt(document.getElementById('bins').value),
          xAxis = d3.scaleLinear().domain([0, d3.max(data)]).range([0, width]),
          thresholds = d3.range(xAxis.domain()[0], xAxis.domain()[1], xAxis.domain()[1] / NumBins),
          bins = d3.histogram().value(function(d) { return d; }).domain(xAxis.domain()).thresholds(thresholds)(data),
          yAxis = d3.scaleLinear().domain([0, d3.max(bins, function(d) { return d.length; })]).range([height, 0]);

    svg.append("g")
       .attr("transform", `translate(0, ${height})`)
       .call(d3.axisBottom(xAxis));

    svg.selectAll("rect").data(bins).enter().append("rect")
       .attr("x", 1)
       .attr("transform", function(d) { return `translate(${xAxis(d.x0)}, ${yAxis(d.length)})`; })
       .attr("width", function(d) { return Math.max(0, xAxis(d.x1) - xAxis(d.x0) - 1); })
       .attr("height", function(d) { return height - yAxis(d.length); })
       .style("fill", "#69b3a2");
}



function regenerate() {
      if (!InputValidation()) {
          return;
      }
      // var NOutsideSamples = parseInt(document.getElementById('outsidesamples').value);
      var Dim = parseInt(document.getElementById('dimension').value);
      var numberOfSamples = parseInt(document.getElementById('samples').value);
      var generatedPoints = generation(Dim, numberOfSamples, Math.pow(2, Dim) - 1); 
     // variable globale
      globalnorms = calculateNorms(generatedPoints); 
      createHistogram(globalnorms); ;
  }
  
  
function refreshHistogram() {
    createHistogram(globalnorms); 
}
  
  document.getElementById('dimension').addEventListener('input', regenerate);
  document.getElementById('samples').addEventListener('input', regenerate); 
  document.getElementById('refreshButton').addEventListener('click', regenerate); 
  document.getElementById('bins').addEventListener('input', refreshHistogram);
  // document.getElementById('outsidesamples').addEventListener('input', regenerate);
  
  regenerate();
  });
  
  