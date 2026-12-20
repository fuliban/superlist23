import { Translator } from "./translator";

export abstract class TranslatorFactory {
    abstract createTranslator():Translator

    getLanguageCode():string {
        const t=this.createTranslator()
        return t.getLanguageCode()
    }

    getLIST():string {
        const t=this.createTranslator()
        return t.getLIST()
    }
    getADDMOREFAV():string{
        const t=this.createTranslator()
        return t.getADDMOREFAV()
    }
    getADDPROD():string{
        const t=this.createTranslator()
        return t.getADDPROD()
    }
    getPURCHASED():string{
        const t=this.createTranslator()
        return t.getPURCHASED()
    }
    getADDSEC():string{
        const t=this.createTranslator()
        return t.getADDSEC()
    }
    getALL():string{
        const t=this.createTranslator()
        return t.getALL()
    }
    getADMINSEC():string{
        const t=this.createTranslator()
        return t.getADMINSEC()
    }
    getBUY():string{
        const t=this.createTranslator()
        return t.getBUY()
    }
    getCOMPLETED():string{
        const t=this.createTranslator()
        return t.getCOMPLETED()
    }
    getCREPROD():string{
        const t=this.createTranslator()
        return t.getCREPROD()
    }
    getDESCRIPTION():string{
        const t=this.createTranslator()
        return t.getDESCRIPTION()
    }
    getEDITPROD():string{
        const t=this.createTranslator()
        return t.getEDITPROD()
    }
    getERROR():string{
        const t=this.createTranslator()
        return t.getERROR()
    }
    getEMPADDCL():string{
        const t=this.createTranslator()
        return t.getEMPADDCL()
    }
    getFAVOURITE():string{
        const t=this.createTranslator()
        return t.getFAVOURITE()
    }
    getFAVOURITES():string{
        const t=this.createTranslator()
        return t.getFAVOURITES()
    }
    getFINDPROD():string{
        const t=this.createTranslator()
        return t.getFINDPROD()
    }
    getGOBACK():string{
        const t=this.createTranslator()
        return t.getGOBACK()
    }
    getHOME():string{
        const t=this.createTranslator()
        return t.getHOME()
    }
    getHISTORY():string{
        const t=this.createTranslator()
        return t.getHISTORY()
    }
    getNOHISTORY():string{
        const t=this.createTranslator()
        return t.getNOHISTORY()
    }
    getFREQUENT():string{
        const t=this.createTranslator()
        return t.getFREQUENT()
    }
    getNOFREQUENT():string{
        const t=this.createTranslator()
        return t.getNOFREQUENT()
    }
    getEVERYDAYS(days:number):string{
        const t=this.createTranslator()
        return t.getEVERYDAYS(days)
    }
    getLASTPURCHASE(daysAgo:number):string{
        const t=this.createTranslator()
        return t.getLASTPURCHASE(daysAgo)
    }
    getDAYSAFTER(days:number):string{
        const t=this.createTranslator()
        return t.getDAYSAFTER(days)
    }
    getNOMATCH():string{
        const t=this.createTranslator()
        return t.getNOMATCH()
    }
    getSHOWALL():string{
        const t=this.createTranslator()
        return t.getSHOWALL()
    }
    getIMAGEURL():string{
        const t=this.createTranslator()
        return t.getIMAGEURL()
    }
    getUPLOADPHOTO():string{
        const t=this.createTranslator()
        return t.getUPLOADPHOTO()
    }
    getREMOVEPHOTO():string{
        const t=this.createTranslator()
        return t.getREMOVEPHOTO()
    }
    getLOADINGPROD():string{
        const t=this.createTranslator()
        return t.getLOADINGPROD()
    }
    getLOGINGOO():string{
        const t=this.createTranslator()
        return t.getLOGINGOO()
    }
    getLANGUA():string{
        const t=this.createTranslator()
        return t.getLANGUA()
    }
    getLOGINFOR():string{
        const t=this.createTranslator()
        return t.getLOGINFOR()
    }
    getLOGOUT():string{
        const t=this.createTranslator()
        return t.getLOGOUT()
    }
    getMARKFAV():string{
        const t=this.createTranslator()
        return t.getMARKFAV()
    }
    getMARKNOFAV():string{
        const t=this.createTranslator()
        return t.getMARKNOFAV()
    }
    getMOREPRODUCTS():string{
        const t=this.createTranslator()
        return t.getMOREPRODUCTS()
    }
    getNEWPRODUCT():string{
        const t=this.createTranslator()
        return t.getNEWPRODUCT()
    }
    getNEWSECTION():string{
        const t=this.createTranslator()
        return t.getNEWSECTION()
    }
    getNOFAV():string{
        const t=this.createTranslator()
        return t.getNOFAV()
    }
    getNOMOREPROD():string{
        const t=this.createTranslator()
        return t.getNOMOREPROD()
    }
    getONLYFAV():string{
        const t=this.createTranslator()
        return t.getONLYFAV()
    }
    getORDERSEC():string{
        const t=this.createTranslator()
        return t.getORDERSEC()
    }
    getPROWOUTC():string{
        const t=this.createTranslator()
        return t.getPROWOUTC()
    }
    getRECENPURC():string{
        const t=this.createTranslator()
        return t.getRECENPURC()
    }
    getREMOVLIST():string{
        const t=this.createTranslator()
        return t.getREMOVLIST()
    }
    getSAVE():string{
        const t=this.createTranslator()
        return t.getSAVE()
    }
    getSECTION():string{
        const t=this.createTranslator()
        return t.getSECTION()
    }
    getSECNONAME():string{
        const t=this.createTranslator()
        return t.getSECNONAME()
    }
    getSECEXISTS():string{
        const t=this.createTranslator()
        return t.getSECEXISTS()
    }
    getUNITS():string{
        const t=this.createTranslator()
        return t.getUNITS()
    }
    getUPDPROD():string{
        const t=this.createTranslator()
        return t.getUPDPROD()
    }
    getUPDSEC():string{
        const t=this.createTranslator()
        return t.getUPDSEC()
    }
}
