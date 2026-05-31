import React,{Component} from "react";
import ReactDOM from 'react-dom'
import './BFS.css'


// var DUMMY_OBSTACLES = ['{"q":4,"r":-2,"s":-2}','{"q":4,"r":-1,"s":-3}','{"q":4,"r":0,"s":-4}']
var DUMMY_OBSTACLES = [

     '{"q":-5,"r":0,"s":5}',
    '{"q":-4,"r":0,"s":4}',
    '{"q":-3,"r":0,"s":3}',

    '{"q":2,"r":4,"s":-6}',
    '{"q":3,"r":4,"s":-7}',
    '{"q":4,"r":4,"s":-8}',

  // Top boundary
  '{"q":-8,"r":-8,"s":16}',
  '{"q":-6,"r":-8,"s":14}',
  '{"q":-4,"r":-8,"s":12}',
  '{"q":-2,"r":-8,"s":10}',
  '{"q":0,"r":-8,"s":8}',
  '{"q":2,"r":-8,"s":6}',
  '{"q":4,"r":-8,"s":4}',
  '{"q":6,"r":-8,"s":2}',

  // Bottom boundary
  '{"q":-7,"r":8,"s":-1}',
  '{"q":-5,"r":8,"s":-3}',
  '{"q":-3,"r":8,"s":-5}',
  '{"q":-1,"r":8,"s":-7}',
  '{"q":1,"r":8,"s":-9}',
  '{"q":3,"r":8,"s":-11}',
  '{"q":5,"r":8,"s":-13}',
  '{"q":7,"r":8,"s":-15}',

  // Left boundary
  '{"q":-10,"r":0,"s":10}',
  '{"q":-10,"r":2,"s":8}',
  '{"q":-10,"r":4,"s":6}',
  '{"q":-10,"r":6,"s":4}',

  // Right boundary
  '{"q":10,"r":-1,"s":-9}',
  '{"q":10,"r":-3,"s":-7}',
  '{"q":10,"r":-5,"s":-5}',
  '{"q":10,"r":-7,"s":-3}',

  // Vertical wall near center-left
  '{"q":-4,"r":-4,"s":8}',
  '{"q":-4,"r":-3,"s":7}',
  '{"q":-4,"r":-2,"s":6}',
  '{"q":-4,"r":-1,"s":5}',
  '{"q":-4,"r":0,"s":4}',
  '{"q":-4,"r":1,"s":3}',

  // Horizontal wall
  '{"q":0,"r":3,"s":-3}',
  '{"q":1,"r":3,"s":-4}',
  '{"q":2,"r":3,"s":-5}',
  '{"q":3,"r":3,"s":-6}',
  '{"q":4,"r":3,"s":-7}',
  '{"q":5,"r":3,"s":-8}',

  // Diagonal wall
  '{"q":3,"r":-3,"s":0}',
  '{"q":4,"r":-4,"s":0}',
  '{"q":5,"r":-5,"s":0}',
  '{"q":6,"r":-6,"s":0}',

  // Random island 1
  '{"q":-7,"r":1,"s":6}',
  '{"q":-6,"r":1,"s":5}',
  '{"q":-6,"r":2,"s":4}',

  // Random island 2
  '{"q":7,"r":-2,"s":-5}',
  '{"q":8,"r":-2,"s":-6}',
  '{"q":8,"r":-1,"s":-7}',

  // Random island 3
  '{"q":2,"r":-6,"s":4}',
  '{"q":3,"r":-6,"s":3}',
  '{"q":2,"r":-5,"s":3}',

  // Random island 4
  '{"q":-2,"r":5,"s":-3}',
  '{"q":-1,"r":5,"s":-4}',
  '{"q":-2,"r":6,"s":-4}',

  // Extra blockers
  '{"q":6,"r":1,"s":-7}',
  '{"q":5,"r":1,"s":-6}',
  '{"q":4,"r":1,"s":-5}',
  '{"q":-8,"r":-1,"s":9}',
  '{"q":-7,"r":-1,"s":8}',
  '{"q":-6,"r":-1,"s":7}'
];



export default class BFS extends React.Component{
    constructor(props){
        super(props);

        this.handleMouseMove=this.handleMouseMove.bind(this)
        this.handleClick = this.handleClick.bind(this)
        this.state={
            hexSize: 20,
            hexOrigin:{x:400, y:300},
            currentHex:{q:0,r:0,s:0,x:0,y:0},
            playerPosition:{q:0,r:0,s:0,x:0,y:0},
            obstacles:DUMMY_OBSTACLES,
            playerPosition:{q:0,r:0,s:0},
            cameFrom:{},
            hexPath:[],
            path:[]
        }
    }

    componentWillMount(){
        let hexParameters = this.getHexParameters() 
        this.setState({
            canvasSize:{ canvasWidth:800, canvasHeight:600},
            hexParameters:hexParameters
        })
    }

    componentDidMount(){
        const {canvasWidth, canvasHeight}= this.state.canvasSize;
        this.canvasHex.width=canvasWidth
        this.canvasHex.height=canvasHeight
        this.canvasInteraction.width=canvasWidth
        this.canvasInteraction.height=canvasHeight
        this.canvasView.width=canvasWidth
        this.canvasView.height=canvasHeight
        this.getCanvasPosition(this.canvasInteraction)
        this.drawHex(this.canvasInteraction,this.Point(this.state.playerPosition.x,this.state.playerPosition.y),1,"black","grey",0.2)
        this.drawHexes()
        this.drawObstacles()
    }

    shouldComponentUpdate(nextProps,nextState){
        if(nextState.currentHex !== this.state.currentHex){
            const {q,r,s,x,y} = nextState.currentHex
            const {canvasWidth,canvasHeight} = this.state.canvasSize
            const ctx=this.canvasInteraction.getContext("2d")
            ctx.clearRect(0,0,canvasWidth,canvasHeight)
            // let currentDistanceLine= nextState.currentDistanceLine
            this.drawPath()
            return true
        }
        if(nextState.cameFrom!==this.state.cameFrom){
            const {canvasWidth,canvasHeight} = this.state.canvasSize
            const ctx=this.canvasView.getContext("2d")
            ctx.clearRect(0,0,canvasWidth,canvasHeight)
            for(let l in nextState.cameFrom){
                const {q,r,s} = JSON.parse(l)
                const {x,y} = this.hexToPixel(this.Hex(q,r))
                this.drawHex(this.canvasView,this.Point(x,y),1,"black","grey",0.1)
                var from=JSON.parse(nextState.cameFrom[l])
                var fromcoOrd = this.hexToPixel(this.Hex(from.q,from.r))
                this.drawArrow(fromcoOrd.x,fromcoOrd.y,x,y)
            }
            return true
        }
        return false;
    }

    getHexCornerCoord(center, i){
        let angle_deg= 60* i+30;
        let angle_rad= Math.PI/ 180 *angle_deg;
        let x=  center.x + this.state.hexSize * Math.cos(angle_rad)
        let y=  center.y + this.state.hexSize * Math.sin(angle_rad)
        return this.Point(x,y);
    }

    Point(x,y){
        return {x:x,y:y}
    }

    drawHex(canvasId, center,lineWidth,lineColor,fillColor){
        for(let i=0;i<=5;i++){
            let start=this.getHexCornerCoord(center,i)
            let end=this.getHexCornerCoord(center,i+1)
            this.fillHex(canvasId,center,fillColor)
            this.drawLine(canvasId,start,end,lineWidth,lineColor)
        }
    }

    drawLine(canvasId,start,end,lineWidth,lineColor){
        const ctx=canvasId.getContext("2d")
        ctx.beginPath()
        ctx.moveTo(start.x, start.y)
        ctx.strokeStyle=lineColor
        ctx.lineWidth=lineWidth
        ctx.lineTo(end.x,end.y)
        ctx.stroke()
        ctx.closePath()
    }


    drawHexes(){
        const {canvasWidth,canvasHeight} = this.state.canvasSize;
        const {hexWidth,hexHeight,vertDist,horizDist}= this.state.hexParameters
        const hexOrigin=this.state.hexOrigin
        let qLeftSide = Math.round(hexOrigin.x/hexWidth) *4
        let qRightSide = Math.round(canvasWidth-hexOrigin.x) / hexWidth*2 
        let rTopSide = Math.round(hexOrigin.y /(hexHeight/2))
        let rBottomSide = Math.round((canvasHeight-hexOrigin.y)/(hexHeight/2))
        var hexPathMap=[]
        var p=0;
        for(let r=0;r<=rBottomSide;r++){
            if(r%2==0 && r!=0){
                p++;
            }
            for(let q=-qLeftSide;q<=qRightSide;q++){
                const {x,y}=this.hexToPixel(this.Hex(q-p,r))

                if((x> hexWidth/2 && x<canvasWidth - hexWidth/2) && (y> hexHeight/2 && y < canvasHeight - hexHeight/2)){
                    this.drawHex(this.canvasHex,this.Point(x,y),"black",1,"grey")
                    // this.drawHexCoordinates(this.canvasHex, this.Point(x,y), this.Hex(q-p, r,-(q-p)-r))
                    var bottomH = JSON.stringify(this.Hex(q-p,r,-(q-p)-r))
                    if(!this.state.obstacles.includes(bottomH)){
                        hexPathMap.push(bottomH)
                    }

                }
            }
        }

        var n=0
        for(let r=-1;r>=-rTopSide;r--){
            if(r%2 !==0){
                n++;
            }

            for(let q=-qLeftSide; q<=qRightSide; q++){
                const {x,y} = this.hexToPixel(this.Hex(q+n,r))
                if((x> hexWidth/2 && x<canvasWidth - hexWidth/2) && (y> hexHeight/2 && y< canvasHeight- hexHeight/2)){
                    this.drawHex(this.canvasHex,this.Point(x,y),"black",1,"grey")
                    // this.drawHexCoordinates(this.canvasHex,this.Point(x,y), this.Hex(q+n, r,-(q+n) -r))
                     var topH = JSON.stringify(this.Hex(q+n,r,-(q+n)-r))
                    if(!this.state.obstacles.includes(topH)){
                        hexPathMap.push(topH)
                    }
                }
            }
        }

        hexPathMap=[].concat(hexPathMap)
        this.setState(
            {hexPathMap:hexPathMap},
            this.breadthFirstSearchCallback=()=>this.breadthFirstSearch(this.state.playerPosition)
        )
    }

    hexToPixel(h){
        let hexOrigin=this.state.hexOrigin
        let x=this.state.hexSize * Math.sqrt(3) * (h.q + h.r/2) + hexOrigin.x;
        let y=this.state.hexSize * 3/2  * h.r + hexOrigin.y
        return this.Point(x,y)
    }

    Hex(q, r, s){
        return {q:q, r:r, s:s}
    }

    drawHexCoordinates(canvasId,center,h){
        const ctx=canvasId.getContext("2d")
        ctx.fillText(h.q,center.x+6,center.y)
        ctx.fillText(h.r,center.x-3,center.y+15)
        ctx.fillText(h.s, center.x-12, center.y)
    }

    getHexParameters(){
        let hexHeight=this.state.hexSize *2
        let hexWidth= Math.sqrt(3)/2 * hexHeight
        let vertDist = hexHeight * 3/4
        let horizDist = hexWidth
        return {hexWidth,hexHeight,vertDist,horizDist}
    }

    handleMouseMove(e){
        const {left,right,top,bottom} = this.state.canvasPosition
        // console.log(e.pageX,e.pageY)
        const {canvasWidth,canvasHeight} = this.state.canvasSize
        const {hexWidth,hexHeight,vertDist,horizDist} = this.state.hexParameters
        let offSetX=e.pageX-left
        let offSetY=e.pageY-top
        const {q,r,s} = this.cubeRound(this.pixelToHex(this.Point(offSetX,offSetY)))
        const {x,y} = this.hexToPixel(this.Hex(q,r,s))
        // console.log(q,r,s,x);
        let playerPosition = this.state.playerPosition
        this.getDistanceLine(this.Hex(0,0,0), this.Hex(q,r,s))
        // console.log(this.state.currentDistanceLine);
        this.getPath(this.Hex(playerPosition.q,playerPosition.r,playerPosition.s),this.Hex(q,r,s))
    
        // this.drawHex(this.canvasInteraction,this.Point(x,y), "green", 2)
        if((x>hexWidth/2 && x<canvasWidth-hexWidth/2) && (y>hexHeight/2 && y<canvasHeight-hexHeight/2)){

            this.setState({
                currentHex:{q,r,s,x,y}
            })
        }
    }

    getCanvasPosition(canvasId){
        let rect = canvasId.getBoundingClientRect()
        this.setState({
            canvasPosition:{left:rect.left, right:rect.right, top:rect.top,bottom:rect.bottom}
        })
    }

    pixelToHex(p){
        let size=this.state.hexSize
        let origin=this.state.hexOrigin
        let q=((p.x - origin.x) * Math.sqrt(3)/3 - (p.y - origin.y) / 3) / size
        let r=(p.y - origin.y) * 2/3 / size
        return this.Hex(q,r,-q,-r)
    }


    cubeRound(cube){
        var rx=Math.round(cube.q)
        var ry=Math.round(cube.r)
        var rz=Math.round(cube.s)

        var x_diff=Math.abs(rx-cube.q)
        var y_diff=Math.abs(ry-cube.r)
        var z_diff=Math.abs(rz-cube.s)

        if(x_diff>y_diff && x_diff>z_diff){
            rx=-ry-rz
        }else if(y_diff > z_diff){
            ry= -rx-rz
        }else{
            rz=-rx-ry
        }
        return this.Hex(rx,ry,rz)
    }

    cubeDirection(direction){
        const cubeDirection = [this.Hex(1,0,-1),this.Hex(1,-1,0), this.Hex(0,-1,1),this.Hex(-1,0,1),this.Hex(-1,1,0),this.Hex(0,1,-1)]
        return cubeDirection[direction]
    }

    cubeAdd(a,b){
        return this.Hex(a.q+b.q,a.r+b.r,a.s+b.s)
    }

    cubeSubstract(hexA,hexB){
        return this.Hex(hexA.q-hexB.q, hexA.r-hexB.r,hexA.s-hexB.s)
    }

    getcubeNeighbour(h,direction){
        return this.cubeAdd(h,this.cubeDirection(direction))
    }

    drawNeighbours(h){
        for(let i=0;i<=5;i++){
            const {q,r,s} =   this.getcubeNeighbour(this.Hex(h.q,h.r,h.s),i)
            const {x,y} = this.hexToPixel(this.Hex(q,r,s))
            this.drawHex(this.canvasInteraction,this.Point(x,y),"red",2)
        }
    }

    cubeDistance(hexA,hexB){
        const {q,r,s} = this.cubeSubstract(hexA,hexB)
        return (Math.abs(q) + Math.abs(r) + Math.abs(s))/2 
    }

    linearInterPolation(a,b,t){
        return (a+ (b-a) *t)
    }

    cubeLinearInt(hexA,hexB,t){
        return this.Hex(this.linearInterPolation(hexA.q,hexB.q,t) , this.linearInterPolation(hexA.r,hexB.r,t) ,this.linearInterPolation(hexA.s,hexB.s,t))
    }

    getDistanceLine(hexA,hexB){
        let dist= this.cubeDistance(hexA,hexB)
        var arr=[]
        for(let i=0;i<=dist;i++){
            let center=this.hexToPixel(this.cubeRound(this.cubeLinearInt(hexA,hexB,1.0/ dist*i)))
            arr=[].concat(arr,center)
        }
        this.setState({
            currentDistanceLine:arr
        })
    }

    fillHex(canvasId,center,fillColor){
        let c0=this.getHexCornerCoord(center,0)
        let c1=this.getHexCornerCoord(center,1)
        let c2=this.getHexCornerCoord(center,2)
        let c3=this.getHexCornerCoord(center,3)
        let c4=this.getHexCornerCoord(center,4)
        let c5=this.getHexCornerCoord(center,5)

        const ctx = canvasId.getContext("2d")
        ctx.beginPath()
        ctx.fillStyle=fillColor
        ctx.globalAlpha=0.1
        ctx.moveTo(c0.x, c0.y)
        ctx.lineTo(c1.x, c1.y)
        ctx.lineTo(c2.x, c2.y)
        ctx.lineTo(c3.x, c3.y)
        ctx.lineTo(c4.x, c4.y)
        ctx.lineTo(c5.x, c5.y)
        ctx.closePath()
        ctx.fill()
    }

    handleClick(){
        // this.addObstacles()
        const {currentHex,cameFrom} = this.state
        const {q,r,s} = currentHex
        if(cameFrom[JSON.stringify(this.Hex(q,r,s))]){
            this.setState(
                {playerPosition:this.Hex(q,r,s)},
                this.breadthFirstSearchCallback=()=>this.breadthFirstSearch(this.state.playerPosition)
            )
        }
    }

    drawObstacles(){
       this.state.obstacles.map((l)=>{
        const {q,r,s}=JSON.parse(l)
        const {x,y}=this.hexToPixel(this.Hex(q,r,s))
        this.drawHex(this.canvasHex,this.Point(x,y),1,"black","black")
       })
    }

    getNeighbors(h){
        var arr=[]
        for(let i=0;i<=5;i++){
            const {q,r,s} = this.getcubeNeighbour(this.Hex(h.q,h.r,h.s),i)
            arr.push(this.Hex(q,r,s))
        }
        return arr
    }

    breadthFirstSearch(playerPosition){
        var frontier=[playerPosition]
        var cameFrom={}
        cameFrom[JSON.stringify(playerPosition)] = JSON.stringify(playerPosition)
        while(frontier.length!=0){
            var current=frontier.shift()
            let arr=this.getNeighbors(current)
            arr.map((l)=>{
                if(!cameFrom.hasOwnProperty(JSON.stringify(l)) && this.state.hexPathMap.includes(JSON.stringify(l))){
                    frontier.push(l)
                    cameFrom[JSON.stringify(l)] = JSON.stringify(current)
                }
            })
        }
        cameFrom = Object.assign({},cameFrom)
        this.setState({
            cameFrom:cameFrom
        })
    }

    getPath(start,current){
        const {cameFrom}=this.state
        start=JSON.stringify(start)
        current=JSON.stringify(current)
        if(cameFrom[current] !=undefined){
            var path=[current]
            while(current!=start){
                current=cameFrom[current]
                path.push(current)
            }
            path=[].concat(path)
            this.setState({
                path:path
            })
        }

    }

    drawPath(){
        let path=this.state.path
        for(let i=0;i<=path.length-1;i++){
            const {q,r}=JSON.parse(path[i])
            const {x,y}=this.hexToPixel(this.Hex(q,r))
            this.drawHex(this.canvasInteraction,this.Point(x,y),1,"black","#05b9f5")
        }
    }

    drawArrow(fromx,fromy,tox,toy){
        var ctx=this.canvasView.getContext("2d")
        var headlen = 5
        var angle=Math.atan2(toy-fromy,tox-fromx)
        ctx.beginPath()
        ctx.moveTo(fromx,fromy)
        ctx.lineTo(tox,toy)
        ctx.strokeStyle="#05b9f5"
        ctx.lineWidth=3
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(tox,toy)
        ctx.globalAlpha=0.3
        ctx.lineTo(tox-headlen*Math.cos(angle-Math.PI/7),toy-headlen*Math.sin(angle-Math.PI/7))
        ctx.lineTo(tox-headlen*Math.cos(angle+Math.PI/7),toy-headlen*Math.sin(angle+Math.PI/7))
        ctx.lineTo(tox,toy)
        ctx.lineTo(tox-headlen*Math.cos(angle-Math.PI/7),toy-headlen*Math.sin(angle-Math.PI/7))
        ctx.strokeStyle="#05b9f5"
        ctx.lineWidth=5
        ctx.stroke()
        ctx.fillStyle="#05b9f5"
        ctx.fill()
    }

    // render(){
    //     return (
    //         <div className="BFS">
    //             <canvas ref={ canvasHex=> this.canvasHex= canvasHex}></canvas>
    //             <canvas ref={ canvasCoordinates=> this.canvasCoordinates= canvasCoordinates}></canvas>
    //             <canvas ref={canvasView=>this.canvasView=canvasView}></canvas>
    //             <canvas ref={canvasInteraction => this.canvasInteraction=canvasInteraction} onMouseMove={this.handleMouseMove}
    //             onClick={this.handleClick}
    //             ></canvas>
    //         </div>
    //     )
    // }

    render(){
    return (
        <div className="page">

            <div className="header">
                <h1>BREADTH FIRST SEARCH</h1>

                <p>
                    <strong>How to use:</strong> Hover over different cells to
                    see the shortest path from the player position.
                </p>

                <h3>How it works:</h3>

                <p>
                    Breadth First Search (BFS) explores the hexagonal grid level
                    by level and guarantees the shortest path in an unweighted graph.
                </p>

                <p>
                    The blue highlighted cells represent the shortest path from
                    the current player position to the selected cell.
                </p>

                <p>
                    Click on a reachable cell to move the player and rebuild the
                    BFS tree from the new position.
                </p>
            </div>

            <div className="board-container">
                <div className="BFS">
                    <canvas ref={canvasHex => this.canvasHex = canvasHex}></canvas>
                    <canvas ref={canvasCoordinates => this.canvasCoordinates = canvasCoordinates}></canvas>
                    <canvas ref={canvasView => this.canvasView = canvasView}></canvas>
                    <canvas
                        ref={canvasInteraction => this.canvasInteraction = canvasInteraction}
                        onMouseMove={this.handleMouseMove}
                        onClick={this.handleClick}
                    ></canvas>
                </div>
            </div>

        </div>
    )
}
}