import { Translator } from "./translator";

export class SpanishTranslator implements Translator {
    getERROR(): string {
        return "ERROR"
    }
    getLanguageCode(): string {
        return "ES"
    }

    getIMAGEURL(): string {
        return "URL Imagen";	
    }
    getUPLOADPHOTO(): string {
        return "Subir foto";
    }
    getREMOVEPHOTO(): string {
        return "Quitar foto";
    }
    getLOADINGPROD(): string {
        return "Cargando lista de productos";    
    }
    getLOGINGOO(): string {
        return "Iniciar sesión con Google";     
    }
    getLANGUA(): string {
        return "Idioma";	
    }
    getLOGINFOR(): string {
        return "Inicie sesión para poder añadir productos";
    }
    getLOGOUT(): string {
        return "Cerrar sesión";
    }
    getMARKFAV(): string {
        return "Marcar como favorito";		
    }
    getMARKNOFAV(): string {
        return "Marcar como no favorito";		
    }
    getMOREPRODUCTS(): string {
        return "Más Productos";			
    }
    getNEWPRODUCT(): string {
        return "Crear Producto";		
    }
    getNEWSECTION(): string {
        return "CREAR SECCIÓN";		
    }
    getNOFAV(): string {
        return "No hay favoritos";											
    }
    getNOMOREPROD(): string {
        return "No hay más productos";											
    }
    getONLYFAV(): string {
        return "Solo Favoritos";											
    }
    getORDERSEC(): string {
        return "ORDENAR SECCIONES";											
    }
    getPROWOUTC(): string {
        return "¡¡Producto sin código!!";											
    }
    getRECENPURC(): string {
        return "COMPRADOS RECIENTEMENTE";											
    }
    getREMOVLIST(): string {
        return "Quitar de la lista";											
    }
    getSAVE(): string {
        return "Grabar";											
    }
    getSECTION(): string {
        return "Sección";											
    }
    getSECNONAME(): string {
        return "¡Sección sin nombre!";											
    }
    getSECEXISTS(): string {
        return "¡Ya existe esta sección!";											
    }
    getUNITS(): string {
        return "Uds.";											
    }
    getUPDPROD(): string {
        return "Producto actualizado";											
    }
    getUPDSEC(): string {
        return "Sección actualizada";											
    }
    getHOME(): string {
        return "Menú principal";
    }
    getHISTORY(): string {
        return "Historial de compras";
    }
    getNOHISTORY(): string {
        return "Todavía no hay compras en el historial";
    }
    getFREQUENT(): string {
        return "Productos frecuentes";
    }
    getNOFREQUENT(): string {
        return "Todavía no hay productos comprados al menos 3 días distintos en el último año";
    }
    getEVERYDAYS(days: number): string {
        return days===1 ? "cada día" : `cada ${days} días`;
    }
    getLASTPURCHASE(daysAgo: number): string {
        if (daysAgo===0) return "Última compra: hoy";
        if (daysAgo===1) return "Última compra: ayer";
        return `Última compra: hace ${daysAgo} días`;
    }
    getDAYSAFTER(days: number): string {
        if (days===0) return "mismo día";
        if (days===1) return "1 día después";
        return `${days} días después`;
    }
    getNOMATCH(): string {
        return "Ningún producto coincide con la búsqueda";
    }
    getSHOWALL(): string {
        return "Ver todos los productos";
    }
    getGOBACK(): string {
        return "Volver";											 
    }
    getFINDPROD(): string {
        return "Buscar un producto";											
    }
    getFAVOURITE(): string {
        return "Favorito";											
    }
    getFAVOURITES(): string {
        return "Favoritos";											
    }
    getEMPADDCL(): string {
        return "(vacío) Pulse en un producto para añadirlo"
    }
    getEDITPROD(): string {
        return "Editar producto";											
    }
    getDESCRIPTION(): string {
        return "Descripción";											
    }
    getCREPROD(): string {
        return "Producto creado";											
    }
    getCOMPLETED(): string {
        return "COMPLETADO";														
    }
    getBUY(): string {
        return "COMPRAR";											
    }
    getADMINSEC(): string {
        return "Administrar Secciones";											
    }
    getALL(): string {
        return "Todos";		
    }
    getADDSEC(): string {
        return "Sección creada";											
    }
    getADDPROD(): string {
        return "Producto añadido a la lista";
    }
    getPURCHASED(): string {
        return "Producto comprado";
    }
    getADDMOREFAV(): string {
        return "(añadir más productos favoritos a la sección)";											
    }
    getLIST(): string {
        return "LISTA"
    }
}
