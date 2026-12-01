(function(root){
const NOAA_CHART_URL='https://gis.charttools.noaa.gov/arcgis/rest/services/MCS/NOAAChartDisplay/MapServer/exts/MaritimeChartService/WMSServer';
function addMapLayers(L,map,container){
 const street=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19,zIndex:200,referrerPolicy:'strict-origin-when-cross-origin',keepBuffer:1,updateWhenIdle:true});
 const chart=L.tileLayer.wms(NOAA_CHART_URL,{layers:'0,1,2,3,4,5,6,7',format:'image/png',transparent:false,version:'1.1.1',tileSize:512,maxZoom:19,maxNativeZoom:17,zIndex:201,keepBuffer:1,updateWhenIdle:true,attribution:'Charts: <a href="https://nauticalcharts.noaa.gov/">NOAA Office of Coast Survey</a>'});
 const panel=document.createElement('div');panel.className='ge-map-style';
 const label=document.createElement('label');label.textContent='Map view';
 const select=document.createElement('select');select.setAttribute('aria-label','Map view');
 for(const [value,text] of [['street','OpenStreetMap'],['chart','NOAA nautical chart']]){const option=document.createElement('option');option.value=value;option.textContent=text;select.appendChild(option);}
 label.appendChild(select);panel.appendChild(label);
 const status=document.createElement('p');status.className='ge-map-style-status';status.setAttribute('role','status');panel.appendChild(status);
 if(container)container.replaceChildren(panel);else map.getContainer().after(panel);
 let saved='street',failed=false,streetFailed=false,loading=false;
 try{saved=localStorage.getItem('grey-expectations-map-style')||saved;}catch{}
 select.value=saved==='chart'?'chart':'street';
 function note(){status.textContent=select.value==='chart'?(failed?'Some NOAA chart tiles could not load. OpenStreetMap remains underneath; switch views to retry.':loading?'Loading NOAA nautical chart…':'NOAA nautical chart · Zoom in for depths, buoys and beacons.'):(streetFailed?'OpenStreetMap tiles could not load. Try the NOAA nautical chart.':'');}
 // Keep street tiles underneath NOAA so gaps do not remove the route context.
 street.addTo(map);
 function apply(){if(select.value==='chart'){if(!map.hasLayer(chart))chart.addTo(map);}else if(map.hasLayer(chart))map.removeLayer(chart);note();}
 chart.on('loading',()=>{failed=false;loading=true;note();});
 chart.on('tileerror',()=>{failed=true;note();});
 chart.on('load',()=>{loading=false;note();});
 street.on('tileerror',()=>{streetFailed=true;note();});
 street.on('load',()=>{streetFailed=false;note();});
 select.addEventListener('change',()=>{try{localStorage.setItem('grey-expectations-map-style',select.value);}catch{}apply();});
 apply();
 map.on('unload',()=>panel.remove());
 return {street,chart,select};
}
root.GreyMapLayers={addMapLayers};
})(globalThis);
