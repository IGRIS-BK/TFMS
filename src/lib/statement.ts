import supabase from "./supabase";


export const drivers = async()=>{
    const response = await supabase .from('drivers').select('*');
    if(response.error){
        throw new Error(response.error.message)
    }
    return response.data
}

export const deleteDriver = async(id:string) =>{
    const response = await supabase.from('drivers').delete().eq("id", id)
    if(response.error){
        throw new Error(response.error.message)
    }
    return response.data
}