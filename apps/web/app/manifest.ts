import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name:"Blush Luxe", short_name:"Blush Luxe", description:"Premium women's bags", start_url:"/", display:"standalone", background_color:"#FAF7F2", theme_color:"#C8A96A", icons:[{src:"/icon.svg",sizes:"any",type:"image/svg+xml"}] };
}
