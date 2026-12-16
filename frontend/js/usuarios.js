
"use strict";

// =====================================================
// CRM EMPRESARIAL
// MÓDULO DE GESTIÓN DE USUARIOS
// ETAPA DE DISEÑO
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // =================================================
    // 1. ICONOS SVG
    // =================================================

    const iconos = {

        users: `
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        `,

        "user-check": `
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="m16 11 2 2 4-4"/>
        `,

        "user-x": `
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="m17 8 5 5"/>
            <path d="m22 8-5 5"/>
        `,

        contact: `
            <rect x="3" y="3" width="18" height="18" rx="3"/>
            <circle cx="12" cy="10" r="3"/>
            <path d="M7 18v-1a5 5 0 0 1 10 0v1"/>
        `,

        search: `
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
        `,

        plus: `
            <path d="M12 5v14"/>
            <path d="M5 12h14"/>
        `,

        refresh: `
            <path d="M20 7v5h-5"/>
            <path d="M4 17v-5h5"/>
            <path d="M6 7a8 8 0 0 1 14 5"/>
            <path d="M18 17a8 8 0 0 1-14-5"/>
        `,

        eye: `
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
            <circle cx="12" cy="12" r="3"/>
        `,

        edit: `
            <path d="m16 3 5 5"/>
            <path d="m4 15 12-12 5 5L9 20l-6 1 1-6Z"/>
        `,

        key: `
            <circle cx="8" cy="15" r="5"/>
            <path d="m12 11 9-9"/>
            <path d="m18 5 3 3"/>
        `,

        power: `
            <path d="M12 2v10"/>
            <path d="M5 5a9 9 0 1 0 14 0"/>
        `

    };

    function icono(nombre) {

        return `
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
            >
                ${iconos[nombre] || ""}
            </svg>
        `;

    }

    document.querySelectorAll("[data-icon]").forEach(elemento => {

        elemento.innerHTML = icono(elemento.dataset.icon);

    });

    const $ = id => document.getElementById(id);
    const el = (tag, text, cls) => { const n=document.createElement(tag); if(text!=null)n.textContent=text; if(cls)n.className=cls; return n; };
    const can = code => window.ControlAccesos?.tienePermiso(code) === true;
    const roles = {administrador:'Administrador',supervisor:'Supervisor',asesor:'Asesor'};
    let actor, usuarios=[], empresas=[], pagina=1, ocupado=false, cargando=false, editando=null, extraAccion=null, foco=null;
    const modal=$('modalUsuario'), form=$('formUsuario'), extra=$('usrExtra');
    function aviso(texto,error=false){const n=el('div',texto,'usr-toast'+(error?' usr-toast-error':'')); $('notificacionesUsuarios').append(n);setTimeout(()=>n.remove(),5000);}
    async function api(path,method='GET',body){
        const r=await fetch(path,{method,credentials:'same-origin',cache:'no-store',...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
        if(r.status===401){window.top.location.replace('/login.html');throw Error('Sesión vencida.');}
        const d=await r.json();if(!r.ok)throw Error(d.mensaje||d.error||'No se pudo completar la operación.');return d;
    }
    const base='/api/usuarios';
    const id=u=>encodeURIComponent(String(u.id));
    const propio=u=>String(u.id)===String(actor.id);
    const puedeCrear=()=>can('usuarios.crear')&&can('usuarios.asignar_roles')&&can('usuarios.asignar_empresas');
    function opciones(select,items,primero){select.replaceChildren();if(primero)select.append(new Option(primero,''));for(const [v,t] of items)select.append(new Option(t,v));}
    function catalogo(){const mapa=new Map();for(const e of [...empresas,...usuarios.flatMap(u=>u.empresas||[])])mapa.set(String(e.id),e.nombre);const anterior=$('filtroEmpresa').value;opciones($('filtroEmpresa'),mapa,'Todas las empresas');if(mapa.has(anterior))$('filtroEmpresa').value=anterior;}
    function accion(contenedor,titulo,ico,clase,fn){const b=el('button',null,'usr-action '+clase);b.type='button';b.title=titulo;b.setAttribute('aria-label',titulo);b.innerHTML=icono(ico);b.addEventListener('click',()=>{if(!ocupado&&!cargando)Promise.resolve().then(fn).catch(e=>aviso(e.message,true));});contenedor.append(b);}
    function render(){
        const q=$('buscarUsuario').value.trim().toLocaleLowerCase(),r=$('filtroRol').value,e=$('filtroEmpresa').value,s=$('filtroEstado').value;
        const lista=usuarios.filter(u=>(!q||`${u.nombre} ${u.correo}`.toLocaleLowerCase().includes(q))&&(!r||u.rol===r)&&(!e||(u.empresas||[]).some(x=>String(x.id)===e))&&(!s||u.activo===(s==='activo')));
        const max=Math.max(1,Math.ceil(lista.length/10));pagina=Math.min(pagina,max);const tbody=$('tablaUsuarios');tbody.replaceChildren();
        for(const u of lista.slice((pagina-1)*10,pagina*10)){
            const tr=el('tr'), td=()=>{const n=el('td');tr.append(n);return n;};const persona=el('div',null,'usr-user');persona.append(el('span',u.nombre.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase(),'usr-avatar'));const info=el('div',null,'usr-user-info');info.append(el('strong',u.nombre),el('small',`ID ${u.id}`));persona.append(info);td().append(persona);td().textContent=u.correo;td().append(el('span',roles[u.rol]||u.rol,'usr-role usr-role-'+(u.rol==='administrador'?'admin':u.rol)));const tags=el('div',null,'usr-company-list');for(const x of u.empresas||[])tags.append(el('span',x.nombre+(x.activo===false?' (inactiva)':''),'usr-company-tag'));if(!tags.childNodes.length)tags.textContent='Sin empresas';td().append(tags);td().append(el('span',u.activo?'Activo':'Inactivo','usr-status usr-status-'+(u.activo?'active':'inactive')));const a=el('div',null,'usr-actions');td().append(a);
            accion(a,'Consultar','eye','usr-action-view',()=>detalle(u));
            if(can('usuarios.editar'))accion(a,'Editar datos','edit','usr-action-edit',()=>abrir(u));
            if(can('usuarios.restablecer_password'))accion(a,'Restablecer contraseña','key','usr-action-password',()=>clave(u));
            if(can('usuarios.asignar_roles')&&actor.rol==='administrador'&&!propio(u))accion(a,'Cambiar rol','contact','usr-action-edit',()=>rolExtra(u));
            if(can('usuarios.asignar_empresas'))accion(a,'Asignar empresas','users','usr-action-view',()=>empresasExtra(u));
            if(can('usuarios.estado')&&!propio(u))accion(a,u.activo?'Inactivar':'Activar','power',u.activo?'usr-action-disable':'usr-action-enable',()=>estadoExtra(u));tbody.append(tr);
        }
        if(!lista.length){const tr=el('tr'),td=el('td','No se encontraron usuarios.','usr-empty');td.className='';td.colSpan=6;td.append(el('div','No hay resultados para los filtros seleccionados.','usr-empty'));tr.append(td);tbody.append(tr);}
        $('resultadoUsuarios').textContent=`${lista.length} de ${usuarios.length} usuarios`; $('usrPagina').textContent=`${pagina} / ${max}`;$('usrAnterior').disabled=pagina<=1;$('usrSiguiente').disabled=pagina>=max;
    }
    async function cargar(){if(cargando)return;cargando=true;$('btnActualizarUsuarios').disabled=true;$('btnNuevoUsuario').disabled=true;try{const d=await api(base);usuarios=d.usuarios;for(const [k,v] of Object.entries({totalUsuarios:'total',usuariosActivos:'activos',usuariosInactivos:'inactivos',asesoresActivos:'asesores_activos'}))$(k).textContent=d.indicadores[v];catalogo();render();}catch(e){usuarios=[];render();for(const k of ['totalUsuarios','usuariosActivos','usuariosInactivos','asesoresActivos'])$(k).textContent='—';$('resultadoUsuarios').textContent='Error de carga';aviso(e.message,true);}finally{cargando=false;$('btnActualizarUsuarios').disabled=false;$('btnNuevoUsuario').disabled=!puedeCrear();}}
    async function cargarEmpresas(){empresas=(await api(base+'/empresas')).empresas;return empresas;}
    function checks(contenedor,seleccion=[]){contenedor.replaceChildren();for(const e of empresas){const l=el('label',null,'usr-company'),c=el('input');c.type='checkbox';c.name='empresas';c.value=String(e.id);c.checked=seleccion.includes(c.value);l.append(c,el('strong',e.nombre));contenedor.append(l);}if(!empresas.length)contenedor.append(el('p','No hay empresas disponibles.'));}
    function seleccion(contenedor){return [...contenedor.querySelectorAll('input[name="empresas"]:checked')].map(x=>x.value);}
    function errorForm(msg=''){ $('errorUsuario').textContent=msg;$('errorUsuario').hidden=!msg;}
    function validarClave(p,c){if(p.length<12||new TextEncoder().encode(p).length>72)throw Error('La contraseña debe tener al menos 12 caracteres y máximo 72 bytes.');if(p!==c)throw Error('Las contraseñas no coinciden.');}
    function campoVisible(input,visible){input.closest('.usr-field').hidden=!visible;input.disabled=!visible;input.required=visible;}
    async function abrir(u=null){if(ocupado)return;ocupado=true;try{if(u)u=(await api(base+'/'+id(u))).usuario;else await cargarEmpresas();editando=u;form.reset();errorForm();$('tituloModalUsuario').textContent=u?'Editar usuario':'Nuevo usuario';$('nombreUsuario').value=u?.nombre||'';$('correoUsuario').value=u?.correo||'';for(const k of ['passwordUsuario','confirmarPassword'])campoVisible($(k),!u);const rol=$('rolUsuario');opciones(rol,Object.entries(roles).filter(([k])=>actor.rol==='administrador'||k==='asesor'),'Seleccione un rol');rol.closest('.usr-form-section').hidden=!!u;rol.disabled=!!u;rol.required=!u;$('empresasUsuario').closest('.usr-form-section').hidden=!!u;if(!u)checks($('empresasUsuario'));else $('empresasUsuario').replaceChildren();$('estadoUsuario').closest('.usr-form-section').hidden=true;$('estadoUsuario').disabled=true;$('guardarUsuario').disabled=false;foco=document.activeElement;modal.hidden=false;document.querySelector('.usr-page').inert=true;$('nombreUsuario').focus();}finally{ocupado=false;}}
    function cerrar(){if(ocupado)return;modal.hidden=true;form.reset();errorForm();document.querySelector('.usr-page').inert=false;foco?.focus();}
    form.addEventListener('submit',async ev=>{ev.preventDefault();if(ocupado)return;ocupado=true;$('guardarUsuario').disabled=true;try{const datos={nombre:$('nombreUsuario').value.trim(),correo:$('correoUsuario').value.trim()};if(datos.nombre.length<2)throw Error('Ingrese un nombre válido.');if(!editando){datos.password=$('passwordUsuario').value;validarClave(datos.password,$('confirmarPassword').value);datos.rol=$('rolUsuario').value;datos.empresas=seleccion($('empresasUsuario'));if(!datos.empresas.length)throw Error('Seleccione al menos una empresa.');}const d=await api(editando?base+'/'+id(editando):base,editando?'PUT':'POST',datos);ocupado=false;cerrar();aviso(d.mensaje||'Usuario guardado.');await cargar();}catch(e){errorForm(e.message);}finally{ocupado=false;$('guardarUsuario').disabled=false;}});
    function abrirExtra(titulo,contenido,fn=null){$('usrExtraTitulo').textContent=titulo;$('usrExtraBody').replaceChildren(contenido);$('usrExtraError').hidden=true;extraAccion=fn;$('usrExtraGuardar').hidden=!fn;extra.showModal();}
    function cerrarExtra(){if(!ocupado)extra.close();}
    extra.addEventListener('close',()=>{$('usrExtraBody').replaceChildren();extraAccion=null;});extra.addEventListener('cancel',e=>{if(ocupado)e.preventDefault();});
    $('usrExtraForm').addEventListener('submit',async e=>{e.preventDefault();if(ocupado||!extraAccion)return;ocupado=true;$('usrExtraGuardar').disabled=true;try{const d=await extraAccion();ocupado=false;extra.close();aviso(d.mensaje||'Operación realizada.');await cargar();}catch(err){$('usrExtraError').textContent=err.message;$('usrExtraError').hidden=false;}finally{ocupado=false;$('usrExtraGuardar').disabled=false;}});
    function campo(t,tipo){const l=el('label',t,'usr-field'),i=el('input');i.type=tipo;i.required=true;if(tipo==='password'){i.autocomplete='new-password';i.minLength=12;}l.append(i);return [l,i];}
    async function detalle(u){u=(await api(base+'/'+id(u))).usuario;const b=el('div');for(const [k,v] of [['Nombre',u.nombre],['Correo',u.correo],['Rol',roles[u.rol]],['Estado',u.activo?'Activo':'Inactivo'],['Empresas',(u.empresas||[]).map(x=>x.nombre).join(', ')]])b.append(el('p',`${k}: ${v}`));abrirExtra('Detalle de usuario',b);}
    function clave(u){const b=el('div',null,'usr-form-grid'),[l,p]=campo('Nueva contraseña','password'),[m,c]=campo('Confirmar contraseña','password');b.append(l,m);abrirExtra('Restablecer contraseña — '+u.nombre,b,()=>{validarClave(p.value,c.value);return api(base+'/'+id(u)+'/password','PATCH',{password:p.value});});}
    function rolExtra(u){const l=el('label','Nuevo rol','usr-field'),s=el('select');opciones(s,Object.entries(roles));s.value=u.rol;l.append(s);abrirExtra('Cambiar rol — '+u.nombre,l,()=>api(base+'/'+id(u)+'/rol','PATCH',{rol:s.value}));}
    async function empresasExtra(u){await cargarEmpresas();u=(await api(base+'/'+id(u))).usuario;const b=el('div',null,'usr-companies');checks(b,(u.empresas||[]).map(x=>String(x.id)));abrirExtra('Asignar empresas — '+u.nombre,b,()=>{const ids=seleccion(b);if(!ids.length)throw Error('Seleccione al menos una empresa.');return api(base+'/'+id(u)+'/empresas','PUT',{empresas:ids});});}
    function estadoExtra(u){abrirExtra(u.activo?'Inactivar usuario':'Activar usuario',el('p',`¿Confirma ${u.activo?'inactivar':'activar'} a ${u.nombre}?`),()=>api(base+'/'+id(u)+'/estado','PATCH',{activo:!u.activo}));}
    async function auditoria(){const d=await api(base+'/auditoria'),b=el('div');if(!d.auditoria.length)b.append(el('p','Sin registros.'));for(const a of d.auditoria){const det=el('details');det.append(el('summary',`${a.accion} · ${a.usuario} · ${new Date(a.creado_en).toLocaleString()}`),el('p',`Responsable: ${a.responsable}`),el('pre',JSON.stringify({anteriores:a.datos_anteriores,nuevos:a.datos_nuevos},null,2)));b.append(det);}abrirExtra('Auditoría de usuarios (últimos 100 registros)',b);}
    $('btnNuevoUsuario').onclick=()=>abrir().catch(e=>aviso(e.message,true));$('btnActualizarUsuarios').onclick=cargar;$('usrAuditoria').onclick=()=>auditoria().catch(e=>aviso(e.message,true));$('cerrarModalUsuario').onclick=cerrar;$('cancelarUsuario').onclick=cerrar;$('usrExtraCerrar').onclick=cerrarExtra;$('usrExtraCancelar').onclick=cerrarExtra;
    modal.addEventListener('click',e=>{if(e.target===modal)cerrar();});document.addEventListener('keydown',e=>{if(modal.hidden)return;if(e.key==='Escape')cerrar();if(e.key==='Tab'){const a=[...modal.querySelectorAll('button,input,select')].filter(x=>!x.disabled&&x.getClientRects().length);if(a.length&&e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus();}else if(a.length&&!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus();}}});
    for(const k of ['buscarUsuario','filtroRol','filtroEmpresa','filtroEstado'])$(k).addEventListener(k==='buscarUsuario'?'input':'change',()=>{pagina=1;render();});$('usrAnterior').onclick=()=>{pagina--;render();};$('usrSiguiente').onclick=()=>{pagina++;render();};window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
    try{const sesion=await api('/api/auth/sesion');actor=sesion.usuario;if(!await window.ControlAccesos.cargar()||!can('usuarios.ver')||!['administrador','supervisor'].includes(actor?.rol))throw Error('Acceso no autorizado.');$('btnNuevoUsuario').hidden=!puedeCrear();$('usrAuditoria').hidden=actor.rol!=='administrador'||!can('usuarios.auditoria');await cargar();}catch(e){$('resultadoUsuarios').textContent='Acceso no disponible';aviso(e.message,true);}
});
