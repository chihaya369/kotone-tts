function clearFile(){
 if(bufferUrl)URL.revokeObjectURL(bufferUrl);
 $('makeWav').hidden=false;save.hidden=true;save.removeAttribute('href');bufferUrl='';wavBlob=null;clearSaveMessage('wavNotice');
}
function prepareFile(pcm,name){
 clearFile();
 const bytes=new ArrayBuffer(44+pcm.byteLength),v=new DataView(bytes);
 const put=(i,t)=>{for(let j=0;j<t.length;j++)v.setUint8(i+j,t.charCodeAt(j))};
 const int=(i,x)=>v.setUint32(i,x,true),short=(i,x)=>v.setUint16(i,x,true);
 put(0,'RIFF');int(4,36+pcm.byteLength);put(8,'WAVEfmt ');int(16,16);short(20,1);short(22,1);
 int(24,16000);int(28,32000);short(32,2);short(34,16);put(36,'data');int(40,pcm.byteLength);
 for(let i=0;i<pcm.length;i++)v.setInt16(44+i*2,pcm[i],true);
 wavBlob=new Blob([bytes],{type:'audio/wav'});
 bufferUrl=URL.createObjectURL(wavBlob);
 save.download='Kotone-'+name+'.wav';save.href=bufferUrl;$('makeWav').hidden=true;save.hidden=false;
}
