{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  outputs = { nixpkgs, ... }:
    let
      pkgs = nixpkgs.legacyPackages.x86_64-linux;
      node = pkgs.nodejs_24;   # change to nodejs_22, nodejs_20 ... per project
    in {
      devShells.x86_64-linux.default = pkgs.mkShell {
        packages = [ node pkgs.pnpm pkgs.typescript-language-server ];
      };
    };
}
