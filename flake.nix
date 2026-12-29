{
  description = "The GitHub profile of hongye";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs = { nixpkgs, ... }:
    let
      forAllSystems = f:
        nixpkgs.lib.genAttrs [ "x86_64-linux" "aarch64-linux" "aarch64-darwin" ]
          (system: f nixpkgs.legacyPackages.${system});
    in
    {
      packages = forAllSystems (pkgs: {
        # `nix run`, in this folder: newest posts and stats. .github/workflows/update.yml runs it every six hours.
        default = pkgs.writeShellApplication {
          name = "update";
          runtimeInputs = [ pkgs.nodejs ];
          text = ''
            node .github/scripts/latest-posts.mjs
            if [ -n "''${GH_TOKEN:-}" ]; then
              node .github/scripts/stats-card.mjs
              node --test .github/scripts/*.test.mjs
            else
              echo "::warning::STATS_TOKEN is not set, so the stats card stays as it is (public numbers alone would be too low)."
            fi
          '';
        };
      });

      # `nix develop`, or direnv: Node, for the scripts.
      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell { packages = [ pkgs.nodejs ]; };
      });
    };
}
