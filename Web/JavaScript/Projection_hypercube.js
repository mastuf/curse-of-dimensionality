    document.addEventListener('DOMContentLoaded', function () {
    
        var currentD, currentN, currentPoints;
    


        function points(Dim, NumberOfPoints) {
            let L = [];
            for (let i = 0; i < NumberOfPoints; i++) {
                let point = [];
                for (let j = 0; j < Dim; j++) {
                    point[j] = Math.random() * 2 - 1;
                }
                L.push(point);
            }
              return L;
        }
    
        
          
        function signVector(v) {
          return math.map(v, val => math.sign(val));
        }

        
        
        function projectOnPlane(point, plan) {
            let y1 = math.dot(point, plan[1]);
            let y2 = math.dot(point, plan[2]);
              return [y1, y2];
        }    
        
    
        function gramSchmidt(A) {
            let W = math.multiply(1 / math.norm(A[0]), A[0]);
            let e1 = math.subtract(A[1], math.multiply(math.dot(A[1], W), W));
            e1 = math.multiply(1 / math.norm(e1), e1);
            let e2 = math.subtract(A[2], math.multiply(math.dot(A[2], W), W));
            e2 = math.subtract(e2, math.multiply(math.dot(e2, e1), e1));
            e2 = math.multiply(1 / math.norm(e2), e2);
              return [W, e1, e2];
      }
      
      
    
    
        function outsideSamples(Dim, numSamples, e1, e2) {
      
            let samplesCorner = [];
            for (let i = 0; i < numSamples; i++) {
              let alpha = Math.random() * 2 - 1; 
              let beta = Math.random() * 2 - 1;      
              let v = math.add(math.multiply(alpha, e1), math.multiply(beta, e2));      
              v = signVector(v.map(component => component / math.norm(v)));      
              samplesCorner.push(v);
          }      
                return samplesCorner;
      }
      
      
      
        function scatter(Dim, preGeneratedPoints, numSamples) {
            let Vect = gramSchmidt(points(Dim, Dim));
             
            let samplesPointsCube = outsideSamples(Dim, numSamples, Vect[1], Vect[2]);
            let samplesPointsCubeProject = samplesPointsCube.map(point => projectOnPlane(point, Vect));
            
            let pointsProject = preGeneratedPoints.map(point => projectOnPlane(point, Vect));
    
            var data = [
                {
                    x: pointsProject.map(p => p[0]),
                    y: pointsProject.map(p => p[1]),
                    mode: 'markers',
                    type: 'scatter',
                    name: 'Points',
                    marker: { size: 3, color:  'black' }
                }
                
                ,
                {
                    x: samplesPointsCubeProject.map(p => p[0]),
                    y: samplesPointsCubeProject.map(p => p[1]),
                    mode: 'markers',
                    type: 'scatter',
                    name: 'OutsidePoints',
                    marker: { size: 6, color: 'red' }
                }
                
            ];
            
            let layout = {
                autosize: true,
    
                title: 'Plot',
                xaxis: {
                    title: 'X',
                    scaleanchor: "y",
                    scaleratio: 1,
                    gridwidth: 2
                },
                yaxis: {
                    title: 'Y',
                    gridwidth: 2
                },
                shapes: [
                    {
                        type: 'circle',
                        xref: 'x',
                        yref: 'y',
                        x0: -1,
                        y0: -1,
                        x1: 1,
                        y1: 1,
                        line: {
                            color: 'blue',
                            width: 2,
                        },
                    },
                    {
                        type: 'circle',
                        xref: 'x',
                        yref: 'y',
                        x0: -Math.sqrt(Dim),
                        y0: -Math.sqrt(Dim),
                        x1: Math.sqrt(Dim),
                        y1: Math.sqrt(Dim),
                        line: {
                            color: 'blue',
                            width: 2,
                        },
                    },
                ],
                template: 'plotly_dark',
                legend: {
                    font: {
                        size: 10
                    }
                }
            };
            
            
            Plotly.react('graph1', data, layout);
            
        }
    
    
    
    function InputValidation() {
    
        var numberOfSamples = parseInt(document.getElementById('samples').value);
    
            
        if (isNaN(numberOfSamples) || numberOfSamples <= 0) {
            alert('Please enter a valid number of samples.');
            return false;
        }
    
        return true;
    }
    
    
    
    
    function SetPoints() {
        if (!InputValidation()) {
            return;
        }
        currentD = parseInt(document.getElementById('dimension').value);
        currentN = parseInt(document.getElementById('samples').value);
        currentPoints = points(currentD, currentN); 
    
    
    }
    
    
    
    function refresh() {
        if (!InputValidation() || !currentPoints) {
            return;
        }
        scatter(currentD, currentPoints, currentD*currentD) ; 
    }
    
    
     
    
    
    document.getElementById('dimension').addEventListener('input', SetPoints);
    document.getElementById('samples').addEventListener('input', SetPoints);
    document.getElementById('refreshButton').addEventListener('click', refresh);
    
    SetPoints()
    });