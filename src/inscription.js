// A hand-lettered inscription built from interlocking strokes in a slanted coordinate system.
export function drawInscription(c,W,H) {
 const w=Math.min(W,H*1.78),portrait=W/H<.66,compact=W/H<1.08;
 const width=portrait?Math.min(w*.5,H*.222):compact?w*.31:Math.min(w*.265,Math.max(w*.243,(w-H*.57)*.456));
 const centerX=portrait?W*.5:compact?W*.207:W*.188;
 const centerY=portrait?H*.094:compact?H*.189:H*.295;
 const sc=width/361;
 c.save();
 c.translate(centerX,centerY);
 c.scale(sc,sc);
 c.translate(-169,-115);
 let ink=c.createLinearGradient(0,-76,3,42);
 for(let [p,col] of [[0,'#dca673'],[.21,'#fff3ca'],[.37,'#f6cd8b'],[.57,'#fff4d4'],[.79,'#edb978'],[1,'#fff2d3']])ink.addColorStop(p,col);
 c.lineJoin='round';c.lineCap='round';c.fillStyle=ink;c.strokeStyle=ink;
 function pen(d,b=1.18){c.lineWidth=b;c.stroke(new Path2D(d))}
 function fill(d){c.fill(new Path2D(d))}
 function dot(x,y,r){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 function M(){
   pen('M-6 1 C-19 8 -41 9 -40 -4 C-40 -16 -20 -19 -21 -10 C-21 -8 -22 -7 -25 -6 M-26 5 C-1 6 7 -41 11 -62 M-33 -43 C-19 -43 -17 -68 8 -67 C21 -67 18 -45 20 -27 M18 -5 Q38 -45 55 -64 M57 -1 C68 2 73 -15 76 -18',1.38);
   fill('M9 -66 C21 -66 22 -60 23 -39 L25 -17 L18 -3 Q17 -1 16 -6 L12 -52 Q12 -63 9 -66 M51 -60 Q57 -68 61 -68 Q64 -68 63 -63 C60 -49 47 -3 57 -2 L62 -2 C42 11 43 -15 51 -60');
   pen('M56 -2 C66 0 71 -20 78 -23 M9 -67 C2 -70 -15 -56 -11 -54',1.25)
 }
 function e(){
   fill('M18 -24 C4 -23 3 0 12 -1 C6 3 -3 -1 0 -13 C2 -21 9 -27 18 -24');
   pen('M3 -10 C18 -12 26 -25 16 -25 M7 -1 Q16 5 31 -18',1.46)
 }
 function r(){
   pen('M-3 -11 C5 -21 7 -31 2 -29 C-4 -26 -1 -19 7 -20 L15 -22 M11 -2 C13 1 19 -4 26 -14',1.44);
   fill('M12 -22 L18 -23 C15 -16 9 1 16 -2 Q11 3 7 -2 C3 -6 8 -16 12 -22')
 }
 function y(){
   pen('M-5 -12 Q4 -28 7 -25 M12 -1 Q18 -2 25 -20 M29 -13 C30 15 13 36 -4 32 C-21 30 1 17 22 11 C48 2 55 -13 65 -9',1.22);
   fill('M4 -24 L11 -26 C8 -16 6 1 13 -2 C2 5 -3 -3 4 -24 M22 -24 L29 -26 Q29 28 2 32 Q21 27 22 -24')
 }
 function C(){
   pen('M63 -44 C77 -52 83 -68 65 -69 C46 -70 23 -49 16 -38 C-7 2 22 14 51 -5 Q58 -10 65 -21 M-9 -58 C-19 -62 -23 -43 -2 -39 C17 -35 36 -49 40 -56',1.47);
   fill('M48 -65 C17 -55 0 -32 1 -13 C2 6 23 10 39 2 C-10 11 13 -43 48 -65 M60 -47 Q49 -38 57 -34 C61 -31 78 -44 78 -58 Q73 -47 60 -47');
   pen('M18 4 C7 5 -5 -4 -1 -15 M-9 -58 Q-3 -55 -8 -51',.89);
 }
 function h(){
   pen('M-4 -11 C15 -32 32 -62 22 -61 C9 -60 4 -29 4 -10 M4 -4 Q14 -25 22 -25 M25 -1 Q29 0 38 -16',1.42);
   fill('M21 -61 Q9 -61 4 -37 Q0 -16 0 1 L6 -1 C7 -23 12 -58 21 -61 M19 -24 C32 -29 28 -20 26 -11 Q23 -2 28 -2 C11 5 21 -14 21 -22 Q21 -24 19 -24')
 }
 function i(){
   pen('M-2 -11 L7 -25 M9 -1 C13 3 19 -9 24 -14',1.28);
   fill('M4 -23 L11 -26 Q5 -2 13 -2 Q7 3 4 -2 Q0 -6 4 -23');
   dot(9,-36,2.93)
 }
 function s(end){
   pen('M-3 -11 L10 -27 M1 -8 C-3 -7 -1 1 7 0 M14 -2 Q21 -3 27 -12',1.33);
   fill('M11 -28 C5 -22 25 -17 18 -6 Q14 1 4 0 Q19 -2 9 -16 Q5 -22 11 -28');
   if(end)pen('M27 -12 C41 -31 63 -28 68 -17 C74 -3 53 1 57 -10 M-149 20 C-72 2 9 38 62 -7',1.21)
 }
 function t(){
   pen('M-3 -10 Q9 -23 13 -45 M-6 -27 Q13 -33 31 -29 M10 -2 Q16 0 23 -12',1.25);
   fill('M9 -45 Q13 -46 16 -48 C11 -29 4 2 16 -4 Q4 5 3 -7 Q2 -18 9 -45')
 }
 function m(){
   pen('M-3 -11 Q-1 -16 6 -24 M5 -5 Q13 -25 20 -25 M20 -5 Q29 -25 35 -25 M40 -2 Q45 0 51 -15',1.42);
   fill('M5 -24 L10 -26 L7 -1 L1 1 Z M17 -24 Q27 -29 26 -17 L23 -1 L16 0 Q24 -27 17 -24 M34 -24 C48 -30 35 -1 43 -3 Q35 3 34 -7 C34 -14 39 -27 34 -24')
 }
 function a(){
   pen('M24 -19 C24 -29 7 -27 3 -12 M6 -1 Q15 4 23 -19 M24 -2 Q28 0 37 -15',1.31);
   fill('M16 -25 C6 -26 -1 -15 0 -6 Q2 2 11 0 Q0 -6 16 -25 M21 -24 L27 -26 Q20 -2 27 -3 C19 5 15 -3 21 -24')
 }
 function star(x,y,r){
   c.save();c.translate(x,y);c.scale(r,r*1.4);
   fill('M0 -1 Q.04 -.05 .84 0 Q.04 .04 0 1 Q-.04 .04 -.84 0 Q-.04 -.05 0 -1');c.restore()
 }
 c.save();c.translate(79,87);c.rotate(-.073);c.transform(1,0,-.322,1,0,0);
 M();c.translate(72,0);e();c.translate(27,0);r();c.translate(24,0);r();c.translate(27,0);y();
 c.restore();
 c.save();c.translate(14,176);c.rotate(-.073);c.transform(1,0,-.322,1,0,0);
 C();c.translate(63,0);h();c.translate(35,0);r();c.translate(22,0);i();c.translate(20,0);s();c.translate(23,0);t();c.translate(20,0);m();c.translate(46,0);a();c.translate(33,0);s(true);c.restore();
 star(268,34,9);star(285,45,3.7);star(33,79,3.8);star(308,115,5.3);
 if(!portrait||W/H<.518){
   c.fillStyle='#ffe3b2';c.strokeStyle='#f6cc96';
   c.font='19px STKaiti,KaiTi,"Songti SC","Noto Serif CJK SC",serif';c.textAlign='center';
   Array.from('圣诞快乐').forEach((v,j)=>c.fillText(v,119+j*34,224));
   pen('M44 217 L84 217 M256 217 L296 217',.69);star(90,217,4);star(250,217,4);
 }
 c.restore()
}
export function resizeLetters(canvas,w,h) {
 const k=Math.min(2.4,2000/w);
 canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);
 drawInscription(canvas.getContext('2d'),canvas.width,canvas.height)
}

export function greeting(c,W,H,phrase){
 if(!phrase)return;
 c.save();
 const fs=Math.min(W*.048,H*.033);
 const y=H*(W/H<.66?.891:.926),x=W*.5;
 const shade=c.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#07020cbf');shade.addColorStop(.589,'#0c051479');shade.addColorStop(1,'#0b041300');
 c.save();c.translate(x,y);c.scale(fs*9.6,fs*1.63);c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
 c.shadowColor='#060211';c.shadowBlur=fs*.31;c.fillStyle='#ffedc6';
 c.font=fs+'px STKaiti,KaiTi,"Noto Serif CJK SC","Songti SC",SimSun,serif';
 c.textAlign='center';c.textBaseline='middle';
 const chars=Array.from(phrase),step=fs*1.105;
 chars.forEach((ch,i)=>c.fillText(ch,x+(i-(chars.length-1)*.5)*step,y));
 for(let d of [-1,1]){
  c.save();c.translate(x+d*(step*chars.length*.5+fs*.7),y);c.scale(fs*d,fs);
  c.beginPath();c.moveTo(-.17,0);c.quadraticCurveTo(0,0,0,-.28);
  c.quadraticCurveTo(.018,-.02,.24,-.02);c.lineTo(1.52,0);
  c.quadraticCurveTo(0,.005,0,.27);c.quadraticCurveTo(-.02,.03,-.17,0);c.fill();c.restore()
 }
 c.restore()
}
