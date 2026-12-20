import { Translator } from "./translator";

export class EnglishTranslator implements Translator {
    getERROR(): string {
        return "ERROR"
    }
  
    getIMAGEURL(): string {
        return "Image URL";														
    }
    getUPLOADPHOTO(): string {
        return "Upload photo";
    }
    getREMOVEPHOTO(): string {
        return "Remove photo";
    }
    getLOADINGPROD(): string {
        return "Loading Products";
    }
    getLOGINGOO(): string {
        return "Login with Google";
    }
    getLANGUA(): string {
        return "Language";														
    }
    getLOGINFOR(): string {
        return "Login to add products";        
    }
    getLOGOUT(): string {
        return "Logout";        
    }
    getMARKFAV(): string {
        return "Mark as favourite";														
    }
    getMARKNOFAV(): string {
        return "Mark as not favourite";														
    }
    getMOREPRODUCTS(): string {
        return "More Products";														
    }
    getNEWPRODUCT(): string {
        return "New Product";														
    }
    getNEWSECTION(): string {
        return "NEW SECTION";														
    }
    getNOFAV(): string {
        return "No favourites";														
    }
    getNOMOREPROD(): string {
        return "No more products";														
    }
    getONLYFAV(): string {
        return "Only Fav";														
    }
    getORDERSEC(): string {
        return "ORDER SECTIONS";														
    }
    getPROWOUTC(): string {
        return "Product without code!!!";														
    }
    getRECENPURC(): string {
        return "RECENTLY COMPLETED";														
    }
    getREMOVLIST(): string {
        return "Remove from list";														
    }
    getSAVE(): string {
        return "Save";														
    }
    getSECTION(): string {
        return "Section";														
    }
    getSECNONAME(): string {
        return "Section without name!!!";														
    }
    getSECEXISTS(): string {
        return "Section exists!!!";														
    }
    getUNITS(): string {
        return "Units";														
    }
    getUPDPROD(): string {
        return "Product Updated";														
    }
    getUPDSEC(): string {
        return "Section Updated";														
    }
    getHOME(): string {
        return "Home";
    }
    getHISTORY(): string {
        return "Purchase history";
    }
    getNOHISTORY(): string {
        return "No purchases in the history yet";
    }
    getFREQUENT(): string {
        return "Frequent products";
    }
    getNOFREQUENT(): string {
        return "No products bought on at least 3 different days in the last year yet";
    }
    getEVERYDAYS(days: number): string {
        return days===1 ? "every day" : `every ${days} days`;
    }
    getLASTPURCHASE(daysAgo: number): string {
        if (daysAgo===0) return "Last bought: today";
        if (daysAgo===1) return "Last bought: yesterday";
        return `Last bought: ${daysAgo} days ago`;
    }
    getDAYSAFTER(days: number): string {
        if (days===0) return "same day";
        if (days===1) return "1 day later";
        return `${days} days later`;
    }
    getNOMATCH(): string {
        return "No product matches the search";
    }
    getSHOWALL(): string {
        return "Show all products";
    }
    getGOBACK(): string {
        return "Go Back";														
    }
    getFINDPROD(): string {
        return "Search product";														
    }
    getFAVOURITE(): string {
        return "Favourite";														
    }
    getFAVOURITES(): string {
        return "Favourites";														
    }
    getEMPADDCL(): string {
        return "(empty) add products by clicking"
    }
    getEDITPROD(): string {
        return "Edit Prod";														
    }
    getDESCRIPTION(): string {
        return "Description";														
    }
    getCREPROD(): string {
        return "Product added";														
    }
    getCOMPLETED(): string {
        return "COMPLETED";														
    }
    getBUY(): string {
        return "BUY";														
    }
    getADMINSEC(): string {
        return "Admin Sections";														
    }
    getALL(): string {
        return "All";														
    }
    getADDSEC(): string {
        return "Section added";														
    }
    getADDPROD(): string {
        return "Added to the list";
    }
    getPURCHASED(): string {
        return "Purchased";
    }
    getADDMOREFAV(): string {
		return "(add more favourite products to this section)";														
    }
    getLIST(): string {
        return "LIST"
    }
    getLanguageCode(): string {
        return "EN"
    }
}
